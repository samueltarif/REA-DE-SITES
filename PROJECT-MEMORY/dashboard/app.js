// Painel somente leitura da memória permanente. Lê window.MEMORIA (dados.js).
(function () {
  "use strict";
  const D = window.MEMORIA;
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "—").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const join = (v) => (Array.isArray(v) ? v.join(", ") : v);
  const link = (p) => /^(docs|3d-toolchain|premium-web-lab|premium-react-engine|PROJECT-MEMORY|biblioteca-3d|skills|AGENTS)/.test(p)
    ? `<a href="../../${encodeURI(p.split(" ")[0])}">${esc(p)}</a>` : esc(p);
  const pct = (n, d) => (d ? Math.round((100 * n) / d) : 0);
  if (!D) { $("conteudo").innerHTML = "<p>dados.js ausente: rode <code>memoria.cmd build</code>.</p>"; return; }

  const OPEN = ["ABERTO", "EM_CORRECAO", "PARCIALMENTE_CORRIGIDO", "REABERTO", "NAO_VERIFICADO"];
  const state = { aba: "roadmap" };
  const f = () => ({ txt: $("f-texto").value.toLowerCase(), ag: $("f-agente").value, mi: $("f-missao").value,
    sev: $("f-sev").value, st: $("f-estado").value });
  const hit = (obj) => !f().txt || JSON.stringify(obj).toLowerCase().includes(f().txt);

  function header() {
    $("nome").textContent = D.project.name;
    $("meta").textContent = `Responsável: ${D.project.owner} · revisão da memória ${D.meta.revision} · hash ${D.meta.hash} · atualizado em ${D.meta.generatedAt}`;
    const c = D.counts;
    const k = [
      ["Missões registradas", c.missions, null],
      ["Concluídas tecnicamente", `${c.technical}/${c.missions}`, pct(c.technical, c.missions)],
      ["Aprovadas por Samuel (registradas)", `${c.humanApproved}/${c.missions}`, pct(c.humanApproved, c.missions)],
      ["Aguardando revisão humana", c.awaitingReview, null],
      ["Erros abertos", `${c.open}/${c.errors}`, pct(c.open, c.errors)],
      ["Erros corrigidos", `${c.fixed}/${c.errors}`, pct(c.fixed, c.errors)],
      ["Erros reincidentes", c.recurrent, null],
      ["Requisitos obrigatórios", c.requirements, null],
    ];
    $("kpis").innerHTML = k.map(([t, v, p]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(t)}</span>${p === null ? "" : `<div class="barra" aria-hidden="true"><i style="width:${p}%"></i></div>`}</div>`).join("");
    const act = D.missions.filter((m) => ["AUTORIZADA", "EM_EXECUCAO", "AGUARDANDO_VALIDACAO"].includes(m.state));
    const next = D.missions.find((m) => ["PLANEJADA", "AGUARDANDO_REVISAO_DO_PLANO"].includes(m.state));
    const p0 = D.errors.filter((e) => e.severity === "P0" && OPEN.includes(e.status));
    const ckp = (D.checkpoints || []).slice(-1)[0];
    const rp = (D.proposals || {}).roadmapProposal || {};
    const faseDe = (id) => ((rp.matrix || []).find((r) => r.mission === id) || {}).phase || "—";
    const fases = () => {
      const aut = (rp.phases || []).filter((f) => (f.authorization || {}).status === "APROVADO");
      return `${(rp.executionOrder || []).join(" → ")}. ` + aut.map((f) => `AUTORIZADA: ${f.id} — ${f.title} (${f.authorization.mission}, ${f.authorization.approvalId}, executor ${f.authorization.executor}). `).join("") + `Próxima fase: ${(D.proposals || {}).nextPhase || "—"} (NÃO autorizada).`;
    };
    $("agora").innerHTML = `<p><b>Em andamento:</b> ${act.map((m) => `${esc(m.id)} ${esc(m.title)} (${esc(m.state)}; ${esc(join(m.agents))})`).join(" · ") || "nenhuma"}</p>
      <p><b>Fases (roadmap oficial):</b> ${esc(fases())}</p>
      <p><b>Próxima planejada por numeração (não autorizada):</b> ${next ? `${esc(next.id)} ${esc(next.title)} (fase ${esc(faseDe(next.id))})` : "—"}</p>
      <p><b>P0 abertos:</b> ${p0.map((e) => `${esc(e.id)} ${esc(e.title)} (${esc(e.status)})`).join(" · ") || "nenhum"}</p>
      <p><b>Próxima ação:</b> ${esc(D.project.nextAction)}</p>
      <p><b>Próximo passo autorizado:</b> ${esc((D.proposals || {}).nextAuthorizedStep)}</p>
      <p><b>Último checkpoint:</b> ${ckp ? `${esc(ckp.id)} · ${esc(ckp.mission)} · ${esc(ckp.at)} — ${esc(ckp.resumePoint)}` : "nenhum"}</p>`;
  }

  function fillFilters() {
    const agents = [...new Set(D.missions.flatMap((m) => m.agents || []))].sort();
    agents.forEach((a) => $("f-agente").insertAdjacentHTML("beforeend", `<option>${esc(a)}</option>`));
    D.missions.forEach((m) => $("f-missao").insertAdjacentHTML("beforeend", `<option value="${esc(m.id)}">${esc(m.id)}</option>`));
    const sts = [...new Set([...D.missions.map((m) => m.state), ...D.errors.map((e) => e.status)])].sort();
    sts.forEach((s) => $("f-estado").insertAdjacentHTML("beforeend", `<option>${esc(s)}</option>`));
  }

  const table = (heads, rows) => rows.length
    ? `<div class="tabela"><table><thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
    : '<p class="vazio">Nenhum item para os filtros atuais.</p>';

  function missionsFiltered() {
    const q = f();
    return D.missions.filter((m) => hit(m) && (!q.ag || (m.agents || []).includes(q.ag)) && (!q.mi || m.id === q.mi) && (!q.st || m.state === q.st));
  }

  const views = {
    roadmap() {
      const ms = missionsFiltered();
      const byState = {};
      D.missions.forEach((m) => { byState[m.state] = (byState[m.state] || 0) + 1; });
      const resumo = Object.entries(byState).map(([s, n]) => `<span class="tag">${esc(s)}: ${n}/${D.missions.length}</span>`).join(" ");
      return `<h2>Roadmap completo</h2><p>${resumo}</p>` + table(["ID", "Missão", "Estado", "Técnica", "Revisão humana", "Responsável", "Fonte"],
        ms.map((m) => [esc(m.id), esc(m.title), `<span class="tag">${esc(m.state)}</span>`, m.technical && m.technical.completedAt ? esc(m.technical.completedAt) : "—",
          esc((m.humanReview || {}).status || "NAO_REGISTRADA"), esc(join(m.agents)), esc(m.sourceLevel)]));
    },
    linha() {
      const ms = missionsFiltered().filter((m) => m.technical && m.technical.completedAt).sort((a, b) => String(a.technical.completedAt).localeCompare(b.technical.completedAt) || a.order - b.order);
      return "<h2>Linha do tempo (conclusões técnicas registradas)</h2>" + (ms.length ? `<div class="linha">${ms.map((m) => `<div><b>${esc(m.technical.completedAt)}</b> — ${esc(m.id)} ${esc(m.title)}<br><small>${esc(m.technical.summary)}</small><br><small>${(m.evidence || []).map(link).join(" · ")}</small></div>`).join("")}</div>` : '<p class="vazio">Sem itens.</p>');
    },
    erros() {
      const q = f();
      const es = D.errors.filter((e) => hit(e) && (!q.sev || e.severity === q.sev) && (!q.st || e.status === q.st) &&
        (!q.mi || [e.originMission, e.identifiedInMission].includes(q.mi)) && (!q.ag || String(e.discoveredBy || "").includes(q.ag)));
      return `<h2>Banco de erros (${es.length}/${D.errors.length})</h2>` + table(["ID", "Sev.", "Estado", "Classe", "Título", "Reinc.", "Prevenção"],
        es.map((e) => [`<a href="../erros-e-solucoes/${esc(e.id)}.md">${esc(e.id)}</a>`, `<span class="tag sev-${esc(e.severity)}">${esc(e.severity)}</span>`,
          `<span class="tag ${OPEN.includes(e.status) ? "" : "st-ok"}">${esc(e.status)}</span>`, esc(e.classification), esc(e.title), esc(e.recurrenceCount), esc(e.prevention)]));
    },
    aprovacoes() {
      const pend = D.missions.filter((m) => m.state === "AGUARDANDO_REVISAO_HUMANA" || m.state === "AGUARDANDO_REVISAO_DO_PLANO");
      return "<h2>Aprovações humanas pendentes</h2>" + table(["Missão", "Título", "Estado"], pend.filter(hit).map((m) => [esc(m.id), esc(m.title), esc(m.state)])) +
        "<h2>Aprovações registradas (somente com evidência explícita de Samuel)</h2>" + table(["ID", "Missão", "Escopo", "Decisão", "Data", "Evidência"],
          D.approvals.filter(hit).map((a) => [esc(a.id), esc(a.mission), esc(a.scope), esc(a.decision), esc(a.date), esc(a.evidence)]));
    },
    riscos() {
      return "<h2>Regras de prevenção de regressão</h2>" + table(["ID", "Regra", "Categorias", "Cuidados", "Erros"],
        D.rules.filter(hit).map((r) => [esc(r.id), esc(r.title), esc(join(r.categories)), esc(join(r.cares)), esc(join(r.errors))])) +
        "<h2>Testes de regressão</h2>" + table(["ID", "Estado", "Teste", "Comando"], D.tests.filter(hit).map((t) => [esc(t.id), esc(t.status), esc(t.title), `<code>${esc(t.command)}</code>`]));
    },
    decisoes() {
      return "<h2>Decisões técnicas</h2>" + table(["ID", "Decisão", "Estado", "Data", "Responsável", "Evidência"],
        D.decisions.filter(hit).map((d) => [esc(d.id), esc(d.title), esc(d.status), esc(d.date), esc(d.owner), link(String(d.evidence))]));
    },
    agentes() {
      return "<h2>Responsabilidades</h2>" + table(["Agente", "Tipo", "Responsabilidades"], D.agents.map((a) => [esc(a.name), esc(a.kind), esc(join(a.responsibilities))])) +
        "<h2>Trabalho ativo</h2>" + table(["ID", "Agente", "Missão", "Estado", "Início", "Arquivos autorizados", "Fonte"],
          D.work.filter(hit).map((w) => [esc(w.id), esc(w.agent), esc(w.mission), esc(w.status), esc(w.startedAt), esc(join(w.authorizedPaths)), esc(w.source)]));
    },
    consumo() {
      return "<h2>Consumo das IAs</h2><p>Diferenças só dentro da mesma janela identificada. Percentual de franquia não é valor financeiro.</p>" +
        Object.entries(D.consumption).map(([k, rows]) => `<h3>${esc(k)}</h3>` + table(["Registro", "Data", "Valor", "Δ", "Observação"],
          rows.map((r) => [esc(r.id), esc(r.at), esc(r.value), r.delta === null ? "—" : esc(r.delta), esc(`${r.deltaNote}; ${r.label}`)]))).join("");
    },
    propostas() {
      const P = D.proposals || {}, pf = P.portfolioProposal || {}, rp = P.roadmapProposal || {};
      const ms = Object.fromEntries(D.missions.map((m) => [m.id, m]));
      return `<h2>Prioridades (Samuel)</h2><ul>${(P.priorities || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` +
        `<h2>Portfólio demonstrativo — ${esc(pf.status)}</h2>` + table(["Site", "Segmento", "Inspiração", "Foco"], (pf.sites || []).map((s) => [esc(s.id), esc(s.segment), esc(s.inspiration), esc(s.focus)])) +
        `<h2>Roadmap proposto — ${esc(rp.status)} (não altera o oficial)</h2>` + table(["Fase", "Título", "Missões existentes", "Itens novos"], (rp.phases || []).map((f) => [esc(f.id), esc(f.title), esc(join(f.existing)), esc(join(f.new))])) +
        "<h2>Matriz anterior × proposta</h2>" + table(["Missão", "Título", "Estado oficial", "Na proposta", "Mudança"], (rp.matrix || []).filter(hit).map((r) => [esc(r.mission), esc((ms[r.mission] || {}).title), esc((ms[r.mission] || {}).state), esc(r.phase), esc(r.change)])) +
        `<h2>Decisões que aguardam Samuel</h2><ul>${(P.pendingSamuelDecisions || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` +
        "<h2>Checkpoints de execução (últimos 15)</h2>" + table(["ID", "Momento", "Missão", "Agente", "Etapa", "Retomada"], (D.checkpoints || []).slice().reverse().map((c) => [esc(c.id), esc(c.at), esc(c.mission), esc(c.agent), esc(c.step), esc(c.resumePoint)]));
    },
    recursos() {
      return "<h2>Ferramentas</h2><p>" + D.tools.map((t) => `<span class="tag">${esc(t)}</span>`).join(" ") + "</p>" +
        "<h2>Referências visuais</h2>" + table(["Nome", "URL", "Situação", "Foco"], D.references.map((r) => [esc(r.name), esc(r.url), esc(r.status), esc(r.focus)])) +
        "<h2>Relatórios e auditorias</h2><ul>" + D.reports.map((r) => `<li>${link(r)}</li>`).join("") + "</ul>" +
        '<h2>Documentos da memória</h2><ul><li><a href="../00-LEIA-PRIMEIRO.md">00-LEIA-PRIMEIRO</a></li><li><a href="../CONTEXTO-RAPIDO.md">CONTEXTO-RAPIDO</a></li><li><a href="../07-ESTADO-ATUAL.md">07-ESTADO-ATUAL</a></li><li><a href="../15-PROTOCOLO-DE-APROVACAO.md">15-PROTOCOLO-DE-APROVACAO</a></li><li><a href="../CONTEXTO-UNIVERSAL-IA.md">CONTEXTO-UNIVERSAL-IA</a></li><li><a href="../PROTOCOLO-CONTINUIDADE-IA.md">PROTOCOLO-CONTINUIDADE-IA</a></li><li><a href="../CHECKPOINT-ATUAL.md">CHECKPOINT-ATUAL</a></li><li><a href="../16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md">16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO</a></li></ul>';
    },
  };

  function render() {
    document.querySelectorAll(".abas button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.aba === state.aba)));
    $("conteudo").innerHTML = views[state.aba]();
  }

  header();
  fillFilters();
  document.querySelectorAll(".abas button").forEach((b) => b.addEventListener("click", () => { state.aba = b.dataset.aba; render(); }));
  ["f-texto", "f-agente", "f-missao", "f-sev", "f-estado"].forEach((id) => $(id).addEventListener("input", render));
  render();
})();
