import type { Content } from "@prismicio/client";
import { FIZZI_HOME_SLICES } from "@/data/fizziHomeSlices";

/**
 * Local fallback document faithful to the official Fizzi public course schema.
 * Keeps `/` fully functional offline without requiring a remote Prismic repository.
 */
export const FIZZI_HOME_DOCUMENT: Content.PageDocument = {
  id: "local-fizzi-home",
  uid: "home",
  url: "/",
  type: "page",
  href: "/api/local/home",
  tags: [],
  first_publication_date: "2024-08-26T04:18:13+0000",
  last_publication_date: "2026-12-16T00:00:00+0000",
  slugs: ["fizzi-soda-for-gutsy-people"],
  linked_documents: [],
  lang: "pt-br",
  alternate_languages: [],
  data: {
    title: [
      {
        type: "heading1",
        text: "Fizzi — Refrigerante para Quem Vive Intenso",
        spans: [],
        direction: "ltr",
      },
    ],
    slices: FIZZI_HOME_SLICES,
    meta_title: "Fizzi — Refrigerante para Quem Vive Intenso",
    meta_description:
      "Descubra o sabor refrescante da Fizzi, focado na saúde intestinal, com poucas calorias, fibras prebióticas e ingredientes naturais.",
    meta_image: {
      id: "local-meta-image",
      dimensions: { width: 1603, height: 1791 },
      alt: "Sabores da Fizzi",
      copyright: null,
      url: "/images/all-cans-bunched.png",
      edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
    },
  },
};

export const LOCAL_PAGE_REGISTRY: Record<string, Content.PageDocument> = {
  home: FIZZI_HOME_DOCUMENT,
};
