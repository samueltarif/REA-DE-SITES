import { Metadata } from "next";
import { notFound } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";

import { getPageDocument, listLocalPageUids } from "@/lib/contentAdapter";
import { components } from "@/slices";

type Params = { uid: string };

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  try {
    const { document: page } = await getPageDocument(params.uid);
    return {
      title: prismic.asText(page.data.title),
      description: page.data.meta_description,
      openGraph: {
        locale: "pt_BR",
        title: page.data.meta_title || undefined,
        images: [{ url: page.data.meta_image.url || "" }],
      },
    };
  } catch {
    notFound();
  }
}

export default async function Page({ params }: { params: Params }) {
  try {
    const { document: page } = await getPageDocument(params.uid);
    return <SliceZone slices={page.data.slices} components={components} />;
  } catch {
    notFound();
  }
}

export async function generateStaticParams() {
  return listLocalPageUids()
    .filter((uid) => uid !== "home")
    .map((uid) => ({ uid }));
}
