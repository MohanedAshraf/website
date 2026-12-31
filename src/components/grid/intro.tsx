import Card from "@/components/card";
import Face3D from "./face-3d";
import Typewriter from "@/components/effects/typewriter";

// Shown from 26 December to 15 January, in the visitor's own time zone
function newYear() {
  const now = new Date();
  if (now.getMonth() === 11 && now.getDate() >= 26) return now.getFullYear() + 1;
  if (now.getMonth() === 0 && now.getDate() <= 15) return now.getFullYear();
  return null;
}

export default function Intro() {
  const year = newYear();
  return (
    <Card className="relative flex h-full w-full items-end md:items-center bg-[#fbf8f4] dark:bg-black">
      <Face3D />
      {/* Keeps the name readable where it overlaps the shoulders on phones */}
      <div className="absolute inset-0 rounded-3xl bg-[radial-gradient(95%_75%_at_0%_100%,rgb(251_248_244/0.9)_35%,transparent)] dark:bg-gradient-to-t dark:from-black/70 dark:via-black/10 dark:to-transparent md:hidden" />
      <div className="pointer-events-none relative z-10 p-5 text-left md:p-10 lg:p-14">
        <h2 className="hero-name text-[1.6rem] md:text-5xl lg:text-6xl font-extrabold leading-[1.05] text-foreground dark:text-white dark:drop-shadow">
          Mohaned <br />
          Metawea
        </h2>
        <div className="mt-1 md:mt-3 text-foreground/80 dark:text-white/90 text-[0.7rem] md:text-base lg:text-lg min-h-[1.5em]">
          {/* Two lines on phones, so the text stays clear of the face */}
          <div className="flex flex-col md:hidden">
            <Typewriter text="Software Engineer" speed={0.03} delay={0.5} cursor={false} />
            <Typewriter text="Product Engineer" speed={0.03} delay={1} cursor={false} />
          </div>
          <div className="hidden md:block">
          <Typewriter 
            text="Software Engineer / Product Engineer" 
            speed={0.03} 
            delay={0.5} 
            cursor={false}
          />
          </div>
        </div>
        {year && (
          <p className="mt-1 font-hand text-[0.7rem] font-medium text-amber-800 dark:text-amber-300 md:mt-5 md:text-base">
            Happy New Year {year}
          </p>
        )}
      </div>
    </Card>
  );
}
