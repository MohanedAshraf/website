import { pageMetadata } from '@/lib/site';
import AboutClient from './about-client';

export const metadata = pageMetadata({
  title: "About",
  description:
    "About Mohaned Metawea: a software engineer building Rakiz, studying database systems and Rust, and starting an M.S. in Computer Science at Georgia Tech in 2027.",
  path: "/about",
});

export default function AboutPage() {
  return <AboutClient />;
}
