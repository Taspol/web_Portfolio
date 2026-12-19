export const SKILL_ICONS = [
  "code",
  "brain",
  "chart",
  "settings",
  "cloud",
  "robot",
  "database",
  "star",
  "school",
  "bulb",
] as const;

export type SkillIcon = (typeof SKILL_ICONS)[number];

export interface AboutContent {
  headline: string;
  paragraphs: string[];
}

export interface EducationContent {
  degree: string;
  school: string;
  note: string; // e.g. "Expected Graduate at 2026"
  gpaLabel: string; // e.g. "CGPA"
  gpa: string; // e.g. "3.67"
}

export interface Language {
  name: string;
  level: string; // e.g. "Native", "Working Proficiency", "HSK3"
  testScore: string; // e.g. "TOEIC: 725" (empty = hidden)
}

export interface Experience {
  role: string;
  company: string;
  period: string;
  description: string;
  skills: string[];
}

export interface Project {
  title: string;
  description: string;
  tech: string[];
  github: string; // empty = hidden
  demo: string; // empty = hidden
  achievement: string; // empty = hidden
}

export interface Award {
  title: string; // badge text, e.g. "1st Place"
  event: string;
  description: string;
  image: string;
}

export interface SkillCategory {
  title: string;
  description: string;
  icon: SkillIcon;
}

export interface CvContent {
  url: string;
  downloadName: string;
}

export interface SiteContent {
  version: number; // bumped on every save; used to detect concurrent edits
  updatedAt: string;
  about: AboutContent;
  education: EducationContent;
  languages: Language[];
  experiences: Experience[];
  projects: Project[];
  awards: Award[];
  skills: SkillCategory[];
  cv: CvContent;
}
