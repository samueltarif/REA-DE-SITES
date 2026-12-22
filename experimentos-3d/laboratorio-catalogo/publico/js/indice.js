const lista = document.getElementById("lista");
for (const p of await (await fetch("/api/produtos")).json()) {
  const li = document.createElement("li"), a = document.createElement("a"), t = document.createElement("strong"), s = document.createElement("span");
  a.href = `/catalogo/${p.slug}`; t.textContent = p.nome; s.textContent = `${p.fabricante} ${p.codigo}${p.disponivel ? "" : ". Arquivos no pacote privado"}`;
  a.append(t, s); li.append(a); lista.append(li);
}
