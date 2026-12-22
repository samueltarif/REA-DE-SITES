/**
 * Textos do site S. Tarif — Vitaminas em Gomas (pt-BR, originais, linguagem de marca — ADR-0036).
 * Produto DEMONSTRATIVO: sem benefícios à saúde, dosagens, certificações, avaliações ou comprovações.
 * Nada aqui fala de tecnologia, modelagem ou do funcionamento do site.
 */

export const SECTION_IDS = ["inicio", "sabor", "ritual", "ingredientes", "experiencia", "gomas", "kits", "duvidas", "final"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export const NAV_LINKS: { id: SectionId; label: string }[] = [
  { id: "sabor", label: "Sabor" },
  { id: "ritual", label: "Ritual" },
  { id: "ingredientes", label: "Ingredientes" },
  { id: "gomas", label: "As gomas" },
  { id: "kits", label: "Kits" },
  { id: "duvidas", label: "Dúvidas" },
];

/** Rótulos curtos do trilho lateral (uma entrada por seção, na ordem de SECTION_IDS). */
export const RAIL_LABELS = ["Início", "Sabor", "Ritual", "Ingredientes", "Experiência", "As gomas", "Kits", "Dúvidas", "Final"];

export const BRAND = { name: "S. Tarif", category: "Vitaminas em Gomas" };

export const HERO = {
  eyebrow: "S. Tarif · Vitaminas em Gomas",
  title: "Pequenas gomas. Grandes momentos.",
  accent: [2, 3],
  body: "Gomas macias de morango e framboesa para deixar a sua rotina mais saborosa, um momento de cada vez.",
  ctaPrimary: "Descobrir",
  ctaSecondary: "Escolher meu kit",
  scrollHint: "Role para descobrir",
};

export const SABOR = {
  index: "01",
  kicker: "O sabor",
  title: "O sabor das frutas vermelhas.",
  accent: [3, 4],
  body: "Morango maduro na primeira nota, framboesa logo em seguida e um toque cítrico no final. Doce na medida certa, daquele jeito que pede só mais uma.",
  details: [
    { label: "Sabor", value: "Morango e framboesa" },
    { label: "Textura", value: "Macia e mastigável" },
    { label: "Praticidade", value: "Sem água, sem preparo" },
  ],
};

export const RITUAL = {
  index: "02",
  kicker: "O ritual",
  title: "Seu novo",
  titleAccent: "ritual diário.",
  /** Cada legenda acompanha um instante da abertura do frasco (t da animação do produto). */
  steps: [
    { from: 0.0, label: "Um giro, e o frasco se abre." },
    { from: 0.17, label: "Nada de água, nada de preparo." },
    { from: 0.28, label: "As gomas vêm até você." },
    { from: 0.42, label: "E o seu momento começa aqui." },
  ],
};

export const INGREDIENTES = {
  index: "03",
  kicker: "Ingredientes",
  title: "O que tem em cada goma?",
  accent: [4, 5],
  items: [
    { name: "Morango e framboesa", note: "O sabor das frutas vermelhas do começo ao fim." },
    { name: "Pectina vegetal", note: "A base que deixa cada goma macia e mastigável." },
    { name: "Toque de limão", note: "Um final leve, que equilibra o doce." },
    { name: "Mix de vitaminas", note: "Composição ilustrativa desta apresentação." },
  ],
  disclaimer: "Composição fictícia, criada para esta demonstração: não há fórmula, dosagem nem tabela nutricional reais.",
};

export const EXPERIENCIA = {
  index: "04",
  kicker: "Experiência",
  title: "Uma experiência a cada mordida.",
  accent: [4],
  body: "Primeiro o perfume de fruta fresca. Depois, a maciez que cede devagar. No fim, aquele frescor que deixa o dia mais leve.",
  words: ["Macia", "Suculenta", "Refrescante"],
};

export const GOMAS = {
  index: "05",
  kicker: "As gomas",
  title: "Macias por dentro. Brilhantes por fora.",
  accent: [3, 4, 5],
  body: "A cor profunda de uma fruta vermelha no ponto certo e uma textura que derrete devagar. Cabem na bolsa, na mesa do escritório e na rotina mais corrida.",
  specs: [
    { value: "60", label: "gomas por frasco", note: "quantidade ilustrativa" },
    { value: "2", label: "frutas vermelhas", note: "morango e framboesa" },
    { value: "0", label: "preparo", note: "é só abrir e aproveitar" },
  ],
};

export interface Offer {
  id: string;
  title: string;
  detail: string;
  /** Preço demonstrativo em reais (número; formatado com Intl pt-BR). */
  price: number;
  unit: string;
  /** Frascos por unidade da oferta (resposta visual do produto ao escolher). */
  jars: number;
  badge?: string;
}

export const KITS = {
  index: "06",
  kicker: "Kits",
  title: "Escolha seu kit.",
  accent: [2],
  body: "Para conhecer, para dividir ou para nunca faltar. Escolha a apresentação e a quantidade.",
  offers: [
    { id: "frasco", title: "Frasco individual", detail: "60 gomas · morango e framboesa", price: 89.9, unit: "", jars: 1 },
    { id: "trio", title: "Kit Trio", detail: "3 frascos · para você e para quem você gosta", price: 239.7, unit: "", jars: 3, badge: "Mais escolhido" },
    { id: "clube", title: "Clube S. Tarif", detail: "1 frasco por mês · pause quando quiser", price: 79.9, unit: "/mês", jars: 1 },
  ] as Offer[],
  quantityLabel: "Quantidade",
  totalLabel: "Total",
  gummiesLabel: (n: number) => `${n * 60} gomas no seu pedido`,
  cta: "Adicionar à sacola",
  toast: "Produto demonstrativo: nenhuma compra foi realizada.",
  note: "Produto demonstrativo. Valores fictícios; nenhuma compra é realizada.",
};

export const DUVIDAS = {
  index: "07",
  kicker: "Dúvidas",
  title: "Perguntas frequentes.",
  accent: [1],
  items: [
    { q: "Qual é o sabor das gomas?", a: "Morango e framboesa, com um leve toque cítrico no final. Doces na medida, sem ficar enjoativas." },
    { q: "Como é a textura?", a: "Macia e mastigável: cede devagar a cada mordida, sem ficar dura nem grudar nos dentes." },
    { q: "Quantas gomas vêm em cada frasco?", a: "Cada frasco traz 60 gomas. Como todo o produto desta apresentação, a quantidade é ilustrativa." },
    { q: "Qual kit escolher?", a: "O frasco individual é ideal para conhecer. O Kit Trio é para dividir ou ter sempre à mão. O Clube S. Tarif entrega um frasco por mês." },
    { q: "Como guardar?", a: "Mantenha o frasco bem fechado, em local fresco e longe do sol, para preservar o sabor e a maciez." },
    { q: "Já posso comprar?", a: "Ainda não. S. Tarif Vitaminas em Gomas é um produto demonstrativo: nenhum pedido, pagamento ou cadastro é realizado." },
  ],
};

export const FINAL = {
  line: "Torne seu dia mais saboroso.",
  accent: [3, 4],
  ctaTop: "Voltar ao início",
  ctaBuy: "Escolher meu kit",
};

export const FOOTER = {
  disclaimer: "S. Tarif Vitaminas em Gomas é um produto demonstrativo. Sabores, composição, quantidades e valores são ilustrativos.",
  signature: "Design e desenvolvimento por S. Tarif",
  rights: `© ${2026} S. Tarif`,
};

export const LOADER_CAPTION = "Separando as gomas";
export const NO_WEBGL = "A animação do produto não pôde ser exibida neste navegador. Todo o conteúdo continua disponível abaixo.";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const formatBRL = (v: number) => brl.format(v);
