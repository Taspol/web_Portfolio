import { BGPattern } from "@/components/ui/bg-pattern";
import type { Project } from "@/lib/content/types";

export default function Projects({ projects }: { projects: Project[] }) {

  return (
    <section id="projects" className="relative py-20 bg-zinc-50 dark:bg-zinc-900/50">
      <BGPattern 
        variant="grid" 
        mask="fade-edges" 
        className="hidden dark:block" 
        fill="rgba(255, 255, 255, 0.05)"
        size={32}
        suppressHydrationWarning
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="text-4xl font-bold text-zinc-900 dark:text-white mb-12 text-center">
          Featured Projects
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <div
              key={index}
              className="bg-white dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 p-6 hover:shadow-lg transition-shadow"
            >
              {project.achievement && (
                <div className="mb-3">
                  <span className="inline-block px-3 py-1 text-sm bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full font-medium">
                    {project.achievement}
                  </span>
                </div>
              )}
              <h3 className="text-2xl font-semibold text-zinc-900 dark:text-white mb-3">
                {project.title}
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 mb-4">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tech.map((tech, techIndex) => (
                  <span
                    key={techIndex}
                    className="px-3 py-1 text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              {(project.github || project.demo) && (
                <div className="flex gap-4 text-sm font-medium">
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noopener noreferrer" className="text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-500">
                      Code →
                    </a>
                  )}
                  {project.demo && (
                    <a href={project.demo} target="_blank" rel="noopener noreferrer" className="text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-500">
                      Demo →
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
