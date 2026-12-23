import { Hero } from "@/features/hero/hero";
import { Experience } from "@/features/experience/experience";
import { Skills } from "@/features/skills/skills";
import { Review } from "@/features/review/review";
import { AiPractice } from "@/features/ai/ai-practice";
import { About } from "@/features/about/about";
import { Contact } from "@/features/contact/contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Experience />
      <Review />
      <AiPractice />
      <Skills />
      <About />
      <Contact />
    </>
  );
}
