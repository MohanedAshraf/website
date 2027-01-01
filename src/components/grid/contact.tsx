import Link from "next/link";
import Card from "@/components/card";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa6";

export default function ContactTile() {
  return (
    <Card variant="glass" pencil="teal" className="relative flex h-full flex-col items-center justify-center">
      <div className="flex h-full w-full items-center justify-between p-4 md:flex-col md:items-start md:p-5">
      <div className="flex items-center gap-2.5">
        <a
          href="https://github.com/mohanedashraf"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub Profile"
          className="sketch-box relative flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground/5 transition-transform duration-300 hover:scale-110"
        >
          <FaGithub className="h-6 w-6 text-foreground/80" />
        </a>
        <a
          href="https://linkedin.com/in/mohanedashraf"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn Profile"
          className="sketch-box relative flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground/5 transition-transform duration-300 hover:scale-110"
        >
          <FaLinkedin className="h-6 w-6 text-foreground/80" />
        </a>
        <a
          href="mailto:mohaned.ashraf.elsayed@gmail.com"
          aria-label="Email Me"
          className="sketch-box relative flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground/5 transition-transform duration-300 hover:scale-110"
        >
          <FaEnvelope className="h-6 w-6 text-foreground/80" />
        </a>
      </div>
      <Link href="/contact" className="font-hand text-right text-sm font-bold text-foreground underline-offset-4 decoration-amber-500 hover:underline md:text-left md:text-lg">
        Say hello
      </Link>
      </div>
    </Card>
  );
}

