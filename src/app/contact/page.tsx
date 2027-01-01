import { pageMetadata } from '@/lib/site';
import ContactClient from './contact-client';

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Get in touch with software engineer Mohaned Metawea by message, GitHub or LinkedIn to ask a question or work together.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactClient />;
}
