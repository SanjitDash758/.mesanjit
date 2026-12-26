import Hero from "@/components/Hero";
import WorkExperience from "@/components/WorkExperience";
import SystemFlow from "@/components/SystemFlow";
import Projects from "@/components/Projects";
import Blogs from "@/components/Blogs";
import Thinking from "@/components/Thinking";
import TechStack from "@/components/TechStack";
import { getAllPostsMeta } from "@/lib/writing";

export default function Home() {
  const posts = getAllPostsMeta();

  return (
    <main className="min-h-screen pt-16">
      <Hero />
      <WorkExperience />
      <Projects />
      <TechStack /> 
      <SystemFlow />
      <Blogs posts={posts} />
      <Thinking />
    </main>
  );
}
      
      

