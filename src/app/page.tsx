import HomeClient from './home-client';
import JsonLd from '@/components/json-ld';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/og.png`,
      jobTitle: "Software Engineer",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Misr University for Science and Technology",
      },
      knowsAbout: ["React", "Next.js", "TypeScript", "Node.js", "Database Systems", "Rust"],
      sameAs: ["https://github.com/MohanedAshraf", "https://www.linkedin.com/in/mohanedashraf"],
    },
  ],
};

export default function Home() {
  return (
    <>
      <JsonLd data={structuredData} />
      <HomeClient />
    </>
  );
}
