"""Minimal JSON-RPC 2.0 stdio client for real MCP server validation."""

from __future__ import annotations

import json
import os
import subprocess
import threading
import time
from typing import Any


class McpStdioClient:
    """Drives a local MCP server process over newline-delimited JSON-RPC stdio."""

    def __init__(self, command: list[str], env_overrides: dict[str, str]) -> None:
        env = os.environ.copy()
        env.update(env_overrides)
        self._proc = subprocess.Popen(
            command,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            encoding="utf-8",
            errors="replace",
            env=env,
        )
        self._next_id = 1
        self._responses: dict[int, dict[str, Any]] = {}
        self._cond = threading.Condition()
        self.stderr_lines: list[str] = []
        self._closed = False
        threading.Thread(target=self._read_stdout, daemon=True).start()
        threading.Thread(target=self._read_stderr, daemon=True).start()

    def _read_stdout(self) -> None:
        assert self._proc.stdout is not None
        for line in self._proc.stdout:
            raw = line.strip()
            if not raw:
                continue
            try:
                msg = json.loads(raw)
            except json.JSONDecodeError:
                continue
            if "id" in msg and isinstance(msg["id"], int):
                with self._cond:
                    self._responses[msg["id"]] = msg
                    self._cond.notify_all()

    def _read_stderr(self) -> None:
        assert self._proc.stderr is not None
        for line in self._proc.stderr:
            self.stderr_lines.append(line.rstrip())

    def request(self, method: str, params: dict[str, Any] | None = None, timeout: float = 30.0) -> dict[str, Any]:
        assert self._proc.stdin is not None
        req_id = self._next_id
        self._next_id += 1
        payload: dict[str, Any] = {"jsonrpc": "2.0", "id": req_id, "method": method}
        if params is not None:
            payload["params"] = params
        self._proc.stdin.write(json.dumps(payload) + "\n")
        self._proc.stdin.flush()

        deadline = time.monotonic() + timeout
        with self._cond:
            while req_id not in self._responses:
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise TimeoutError(f"MCP timeout waiting for {method} (id={req_id})")
                self._cond.wait(timeout=remaining)
            return self._responses.pop(req_id)

    def notify(self, method: str, params: dict[str, Any] | None = None) -> None:
        assert self._proc.stdin is not None
        payload: dict[str, Any] = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            payload["params"] = params
        self._proc.stdin.write(json.dumps(payload) + "\n")
        self._proc.stdin.flush()

    def initialize(self) -> dict[str, Any]:
        res = self.request(
            "initialize",
            {
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {"name": "rea-sites-validator", "version": "1.0.0"},
            },
        )
        self.notify("notifications/initialized")
        return res

    def list_tools(self) -> list[str]:
        res = self.request("tools/list", {})
        tools = res.get("result", {}).get("tools", [])
        return [t.get("name", "") for t in tools if isinstance(t, dict)]

    def call_tool(self, name: str, arguments: dict[str, Any], timeout: float = 45.0) -> dict[str, Any]:
        return self.request("tools/call", {"name": name, "arguments": arguments}, timeout=timeout)

    def close(self) -> None:
        if self._closed:
            return
        self._closed = True
        try:
            if self._proc.stdin:
                self._proc.stdin.close()
            self._proc.wait(timeout=5)
        except Exception:
            self._proc.kill()

    def __enter__(self) -> "McpStdioClient":
        return self

    def __exit__(self, *_args: object) -> None:
        self.close()
