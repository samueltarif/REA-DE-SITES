// Baixa a fonte Alpino direto do site oficial (Fontshare). A licença ITF FFL permite usar no site,
// mas não permite redistribuir os arquivos: por isso eles não ficam no repositório.
// Uso: npm run fonte
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const ORIGEM = "https://api.fontshare.com/v2/fonts/download/alpino";
const DESTINO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/fonts");
// O .woff2 é o arquivo dos sites; o .woff só é usado na demonstração original do curso (rota /).
const ESPERADOS = {
  "Alpino-Variable.woff2": ["663b116eff9cc1544042000edcbb3ce28fb038fb33cf46b7e2e0cd74ee1164ec"],
  "Alpino-Variable.woff": ["2b2e522058cc10c7d9b2798e28b8417f6d964737102048b683b373a8f8964871"],
};
const resumo = (dados) => createHash("sha256").update(dados).digest("hex");

/** Extrai um arquivo do ZIP pelo diretório central. */
function extrair(zip, nome) {
  let fim = zip.length - 22;
  while (fim >= 0 && zip.readUInt32LE(fim) !== 0x06054b50) fim--;
  if (fim < 0) throw new Error("O arquivo recebido não é um ZIP válido.");
  let p = zip.readUInt32LE(fim + 16);
  for (let i = zip.readUInt16LE(fim + 10); i > 0; i--) {
    const [metodo, tamanho] = [zip.readUInt16LE(p + 10), zip.readUInt32LE(p + 20)];
    const [n, extra, nota] = [zip.readUInt16LE(p + 28), zip.readUInt16LE(p + 30), zip.readUInt16LE(p + 32)];
    if (zip.toString("utf8", p + 46, p + 46 + n).endsWith("/" + nome)) {
      const local = zip.readUInt32LE(p + 42);
      const inicio = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const dados = zip.subarray(inicio, inicio + tamanho);
      return metodo === 8 ? inflateRawSync(dados) : Buffer.from(dados);
    }
    p += 46 + n + extra + nota;
  }
  throw new Error(`${nome} não encontrado no pacote do Fontshare.`);
}

const faltam = Object.keys(ESPERADOS).filter((n) => !fs.existsSync(path.join(DESTINO, n)));
if (!faltam.length) {
  console.log("Fonte Alpino já instalada.");
} else {
  const r = await fetch(ORIGEM);
  if (!r.ok) throw new Error(`Fontshare respondeu ${r.status}. Baixe em https://www.fontshare.com/fonts/alpino`);
  const zip = Buffer.from(await r.arrayBuffer());
  fs.mkdirSync(DESTINO, { recursive: true });
  for (const nome of faltam) {
    const dados = extrair(zip, nome);
    fs.writeFileSync(path.join(DESTINO, nome), dados);
    console.log(`${nome}: ${ESPERADOS[nome].includes(resumo(dados)) ? "idêntica à do projeto" : "versão atual do Fontshare (diferente da usada antes)"}`);
  }
}
