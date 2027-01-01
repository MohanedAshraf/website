import { pageMetadata } from '@/lib/site';
import ProjectsClient from './projects-client';

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Projects built by software engineer Mohaned Metawea, including Rakiz, a gym management platform made with React, Next.js, Node.js, Docker and Redis.",
  path: "/experience/projects",
});

export default function ProjectsPage() {
  return <ProjectsClient />;
}
