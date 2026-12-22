@echo off
setlocal
rem Atalho da memoria permanente. Python configuravel pela variavel REA_PYTHON.
set "MEMDIR=%~dp0"
if defined REA_PYTHON (set "PY=%REA_PYTHON%") else (set "PY=C:\Python314\python.exe")
if not exist "%PY%" set "PY=python"
"%PY%" -X utf8 "%MEMDIR%scripts\memoria.py" %*
exit /b %ERRORLEVEL%
