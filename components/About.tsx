import { BGPattern } from "@/components/ui/bg-pattern";
import type { AboutContent, EducationContent, Language } from "@/lib/content/types";

export default function About({
  about,
  education,
  languages,
}: {
  about: AboutContent;
  education: EducationContent;
  languages: Language[];
}) {
  return (
    <section id="about" className="relative py-20 bg-zinc-50 dark:bg-zinc-900/50">
      <BGPattern 
        variant="grid" 
        mask="fade-edges" 
        className="hidden dark:block" 
        fill="rgba(255, 255, 255, 0.05)"
        size={32}
        suppressHydrationWarning
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="text-4xl font-bold text-zinc-900 dark:text-white mb-4 text-center">
          About Me
        </h2>
        <p className="text-center text-zinc-600 dark:text-zinc-400 mb-12 max-w-2xl mx-auto">
          Computer Engineering student passionate about bridging hardware and software innovation
        </p>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Profile Card */}
          <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-700 p-8">
            <div className="flex flex-col items-center mb-6">
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-white">Taspol Sawasdee</h3>
              <p className="text-blue-600 dark:text-blue-500 font-medium">{about.headline}</p>
            </div>

            <div className="space-y-4 text-center">
              {about.paragraphs.map((para, i) => (
                <p key={i} className="text-lg text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* Info Cards Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Education Card */}
            <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-md border border-zinc-200 dark:border-zinc-700 p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-600 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Education</h3>
              </div>
              <div className="space-y-2">
                <p className="font-semibold text-zinc-900 dark:text-white">
                  {education.degree}
                </p>
                <p className="text-zinc-700 dark:text-zinc-300">
                  {education.school}
                </p>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{education.note}</span>
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-900/30 text-zinc-700 dark:text-zinc-400 rounded-full text-sm font-semibold"> 
                    {education.gpaLabel}: {education.gpa}
                  </span>
                </div>
              </div>
            </div>

            {/* Languages Card */}
            <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-md border border-zinc-200 dark:border-zinc-700 p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-600 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Languages</h3>
              </div>
              <div className="space-y-3">
                {languages.map((lang, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-700 dark:text-zinc-300 font-medium">{lang.name}</span>
                      <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-full text-sm">
                        {lang.level}
                      </span>
                    </div>
                    {lang.testScore && (
                      <div className="flex justify-end mt-1">
                        <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded text-xs font-medium">
                          {lang.testScore}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
