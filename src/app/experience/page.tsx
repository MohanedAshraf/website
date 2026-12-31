import { pageMetadata } from '@/lib/site';
import ExperienceClient from './experience-client';

export const metadata = pageMetadata({
  title: "Experience",
  description:
    "Work experience and education of software engineer Mohaned Metawea, including LXT, TJM Labs, Udacity, Viavi Solutions and Orange Business.",
  path: "/experience",
});

export default function ExperiencePage() {
  return <ExperienceClient />;
}
