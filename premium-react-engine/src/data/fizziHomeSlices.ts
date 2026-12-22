import type { Content } from "@prismicio/client";

const p = (text: string) =>
  [{ type: "paragraph", text, spans: [], direction: "ltr" }] as [{ type: "paragraph"; text: string; spans: []; direction: "ltr" }];

const h2 = (text: string) =>
  [{ type: "heading2", text, spans: [], direction: "ltr" }] as [{ type: "heading2"; text: string; spans: []; direction: "ltr" }];

export const FIZZI_HOME_SLICES: Content.PageDocument["data"]["slices"] = [
  {
    id: "hero-local",
    slice_type: "hero",
    slice_label: null,
    variation: "default",
    version: "initial",
    items: [],
    primary: {
      heading: [{ type: "heading1", text: "Viva Intenso", spans: [], direction: "ltr" }],
      subheading: p("Refrigerante Perfeito"),
      body: p("3–5 g de açúcar. 9 g de fibras. 5 sabores deliciosos."),
      button_text: "Comprar agora",
      button_link: { link_type: "Web", url: "#choose-flavor" },
      cans_image: {
        id: "local-cans-image",
        dimensions: { width: 1603, height: 1791 },
        alt: "Todos os sabores da Fizzi",
        copyright: null,
        url: "/images/all-cans-bunched.png",
        edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
      },
      second_heading: h2("Prove os cinco sabores"),
      second_body: p(
        "Nosso refrigerante é feito com suco de fruta de verdade e um toque de açúcar de cana. Nunca usamos adoçantes artificiais nem xarope de milho. Experimente os cinco sabores e descubra o seu favorito!",
      ),
    },
  },
  {
    id: "sky-dive-local",
    slice_type: "sky_dive",
    slice_label: null,
    variation: "default",
    version: "initial",
    items: [],
    primary: { sentence: "Mergulhe em mais saúde", flavor: "lemonLime" },
  },
  {
    id: "carousel-local",
    slice_type: "carousel",
    slice_label: null,
    variation: "default",
    version: "initial",
    items: [],
    primary: {
      heading: h2("Escolha seu sabor"),
      price_copy: p("12 latas — R$ 179,90"),
    },
  },
  {
    id: "alternating-text-local",
    slice_type: "alternating_text",
    slice_label: null,
    variation: "default",
    version: "initial",
    items: [],
    primary: {
      text_group: [
        {
          heading: h2("Saúde Intestinal de Verdade"),
          body: p(
            "Nosso refrigerante é rico em prebióticos e 1 bilhão de probióticos, cuidando do seu intestino com leveza. Diga adeus ao desconforto e dê boas-vindas a um sistema digestivo equilibrado a cada gole.",
          ),
        },
        {
          heading: h2("Poucas Calorias, Muito Sabor"),
          body: p(
            "Aproveite um sabor marcante e refrescante sem culpa. Com apenas 20 calorias por lata, você curte todo o sabor que deseja sem abrir mão de nada.",
          ),
        },
        {
          heading: h2("Naturalmente Refrescante"),
          body: p(
            "Feito apenas com os melhores ingredientes naturais, nosso refrigerante é livre de adoçantes e aromas artificiais. Um sabor leve e puro que faz tão bem quanto parece.",
          ),
        },
      ],
    },
  },
  {
    id: "big-text-local",
    slice_type: "big_text",
    slice_label: null,
    variation: "default",
    version: "initial",
    items: [],
    primary: {},
  },
];
