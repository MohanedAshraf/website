import type { Metadata } from "next";

// The address the site is served from; the version without www redirects here
export const SITE_URL = "https://www.mohanedmetawea.com";
export const SITE_NAME = "Mohaned Metawea";

const SHARE_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Pencil portrait of Mohaned Metawea, Software Engineer and Product Engineer",
};

/** Title, description, canonical address and share preview for one page */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: { absolute: shareTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: path,
      siteName: SITE_NAME,
      title: shareTitle,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      creator: "@mohanedMetawea",
      images: [SHARE_IMAGE],
    },
  };
}
