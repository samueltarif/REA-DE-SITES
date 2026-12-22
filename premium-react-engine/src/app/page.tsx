import { Metadata } from "next";
import { SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";

import { getPageDocument } from "@/lib/contentAdapter";
import { components } from "@/slices";

export async function generateMetadata(): Promise<Metadata> {
  const { document: home } = await getPageDocument("home");

  return {
    title: prismic.asText(home.data.title),
    description: home.data.meta_description,
    openGraph: {
      locale: "pt_BR",
      title: home.data.meta_title ?? undefined,
      images: [{ url: home.data.meta_image.url ?? "" }],
    },
  };
}

export default async function Index() {
  const { document: home } = await getPageDocument("home");

  return <SliceZone slices={home.data.slices} components={components} />;
}
