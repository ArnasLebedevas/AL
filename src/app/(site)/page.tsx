import { Hero } from "@/features/hero/hero";
import { Experience } from "@/features/experience/experience";
import { Skills } from "@/features/skills/skills";
import { Process } from "@/features/process/process";
import { About } from "@/features/about/about";
import { Contact } from "@/features/contact/contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Experience />
      <Skills />
      <Process />
      <About />
      <Contact />
    </>
  );
}
