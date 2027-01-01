import { SITE_NAME, SITE_URL, pageMetadata } from '@/lib/site';
import JsonLd from '@/components/json-ld';
import RakizClient from './rakiz-client';

export const metadata = pageMetadata({
  title: "Rakiz, Gym Management Platform",
  description:
    "How Mohaned Metawea built Rakiz, a gym management platform for gyms in Egypt with memberships, revenue tracking and QR code entry. See the design and tech stack.",
  path: "/experience/projects/rakiz",
});

const crumbs = [
  ["Home", "/"],
  ["Experience", "/experience"],
  ["Projects", "/experience/projects"],
  ["Rakiz", "/experience/projects/rakiz"],
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Rakiz",
      description: "Gym management platform for gyms in Egypt.",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://xn--rkiz-qsa.com/",
      image: `${SITE_URL}/images/projects/rakiz-landing-light.png`,
      creator: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: SITE_NAME, url: SITE_URL },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map(([name, path], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: SITE_URL + path,
      })),
    },
  ],
};

export default function RakizPage() {
  return (
    <>
      <JsonLd data={structuredData} />
      <RakizClient />
    </>
  );
}
