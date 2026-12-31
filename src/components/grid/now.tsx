import Link from "next/link";
import Card from "@/components/card";

const items = [
  { name: "Rakiz", detail: "building", href: "/experience/projects/rakiz" },
  { name: "Georgia Tech", detail: "M.S. CS", href: "/experience" },
  { name: "Rust", detail: "studying", href: "/about" },
];

export default function NowTile() {
  return (
    <Card variant="glass" className="h-full w-full">
      <div className="flex h-full w-full items-center justify-between gap-5 px-4 py-2 md:flex-col md:items-start md:p-5 md:[@media(max-height:800px)]:p-3.5">
        <p className="pencil-mark bg-gradient-to-r from-amber-500 to-teal-500 bg-clip-text text-4xl font-bold leading-none tracking-tight text-transparent lg:text-5xl md:[@media(max-height:800px)]:text-3xl">
          2027
        </p>
        <ul className="w-full max-w-[210px] font-hand text-[13px] leading-tight md:max-w-none">
          {items.map((item) => (
            <li key={item.name}>
              <Link
                href={item.href}
                className="flex items-baseline justify-between gap-2 whitespace-nowrap py-0.5 font-semibold text-foreground hover:underline underline-offset-4 decoration-amber-500"
              >
                {item.name}
                <span className="truncate font-medium text-foreground/70">{item.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
