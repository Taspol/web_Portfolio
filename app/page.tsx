import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import Certificates from "@/components/Certificates";
import Projects from "@/components/Projects";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import AiChat from "@/components/AiChat";
import { getContent } from "@/lib/content/store";

// Content is edited at runtime from the admin page, so read it per request.
export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await getContent();
  return (
    <>
      <Navigation />
      <main>
        <Hero />
        <About about={content.about} education={content.education} languages={content.languages} />
        <Experience experiences={content.experiences} />
        <Projects projects={content.projects} />
        <Skills skills={content.skills} />
        <Certificates awards={content.awards} cv={content.cv} />
        <Contact />
      </main>
      <Footer />
      <AiChat />
    </>
  );
}
