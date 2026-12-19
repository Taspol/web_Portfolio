import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { DEFAULT_CONTENT } from "./defaults";
import { SKILL_ICONS, type SiteContent, type SkillIcon } from "./types";

// All runtime data lives outside the build so it survives redeploys.
// Mount this directory as a volume when self-hosting (e.g. Docker).
export const DATA_DIR = path.resolve(process.env.CONTENT_DIR || path.join(process.cwd(), "data"));
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const MAX_BACKUPS = 30;

// ---------- validation ----------

function str(v: unknown, max = 2000): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function strList(v: unknown, maxItems = 30, maxLen = 100): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((s) => str(s, maxLen)).filter(Boolean).slice(0, maxItems);
}

function list<T>(v: unknown, map: (o: Record<string, unknown>) => T, maxItems = 100): T[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((o): o is Record<string, unknown> => !!o && typeof o === "object")
    .slice(0, maxItems)
    .map(map);
}

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
}

/** Only allow site-relative paths or http(s) URLs, so nothing like `javascript:` reaches an href. */
export function safeUrl(v: unknown): string {
  const s = str(v, 1000);
  if (!s || s === "#") return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

export function sanitizeContent(input: unknown): Omit<SiteContent, "version" | "updatedAt"> {
  const c = obj(input);
  const about = obj(c.about);
  const edu = obj(c.education);
  const cv = obj(c.cv);
  return {
    about: {
      headline: str(about.headline, 200),
      paragraphs: strList(about.paragraphs, 10, 3000),
    },
    education: {
      degree: str(edu.degree, 200),
      school: str(edu.school, 200),
      note: str(edu.note, 200),
      gpaLabel: str(edu.gpaLabel, 30),
      gpa: str(edu.gpa, 30),
    },
    languages: list(c.languages, (o) => ({
      name: str(o.name, 60),
      level: str(o.level, 60),
      testScore: str(o.testScore, 60),
    }), 20),
    experiences: list(c.experiences, (o) => ({
      role: str(o.role, 200),
      company: str(o.company, 200),
      period: str(o.period, 100),
      description: str(o.description, 3000),
      skills: strList(o.skills),
    })),
    projects: list(c.projects, (o) => ({
      title: str(o.title, 200),
      description: str(o.description, 3000),
      tech: strList(o.tech),
      github: safeUrl(o.github),
      demo: safeUrl(o.demo),
      achievement: str(o.achievement, 200),
    })),
    awards: list(c.awards, (o) => ({
      title: str(o.title, 100),
      event: str(o.event, 200),
      description: str(o.description, 1000),
      image: safeUrl(o.image),
    })),
    skills: list(c.skills, (o) => ({
      title: str(o.title, 100),
      description: str(o.description, 1000),
      icon: (SKILL_ICONS as readonly string[]).includes(o.icon as string)
        ? (o.icon as SkillIcon)
        : "code",
    }), 30),
    cv: {
      url: safeUrl(cv.url),
      downloadName: str(cv.downloadName, 100).replace(/[^\w.\- ]/g, "") || "CV.pdf",
    },
  };
}

// ---------- read / write ----------

export async function getContent(): Promise<SiteContent> {
  try {
    const raw = await fs.readFile(CONTENT_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      ...sanitizeContent(parsed),
      version: Number(parsed.version) || 0,
      updatedAt: str(parsed.updatedAt, 40) || DEFAULT_CONTENT.updatedAt,
    };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error("[content] failed to read content.json, serving defaults:", err);
    }
    return DEFAULT_CONTENT;
  }
}

// Serialise writes within this process so two saves can't interleave.
let writeChain: Promise<unknown> = Promise.resolve();

export class VersionConflictError extends Error {}

export function saveContent(input: unknown, baseVersion: number): Promise<SiteContent> {
  const run = async () => {
    const current = await getContent();
    if (current.version !== baseVersion) {
      throw new VersionConflictError(
        "The content was changed somewhere else (another tab?). Reload the page and try again."
      );
    }
    const next: SiteContent = {
      ...sanitizeContent(input),
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };

    await fs.mkdir(BACKUP_DIR, { recursive: true });
    // Back up the previous version before overwriting it.
    try {
      const stamp = current.updatedAt.replace(/[:.]/g, "-");
      await fs.copyFile(CONTENT_FILE, path.join(BACKUP_DIR, `content-v${current.version}-${stamp}.json`));
      await pruneBackups();
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }

    // Atomic write: write to a temp file, then rename over the real one.
    const tmp = `${CONTENT_FILE}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(next, null, 2), "utf8");
    await fs.rename(tmp, CONTENT_FILE);
    return next;
  };
  const p = writeChain.then(run, run);
  writeChain = p.catch(() => undefined);
  return p;
}

async function pruneBackups() {
  const files = (await fs.readdir(BACKUP_DIR)).filter((f) => f.endsWith(".json"));
  if (files.length <= MAX_BACKUPS) return;
  const withTimes = await Promise.all(
    files.map(async (f) => ({ f, t: (await fs.stat(path.join(BACKUP_DIR, f))).mtimeMs }))
  );
  withTimes.sort((a, b) => a.t - b.t);
  await Promise.all(
    withTimes.slice(0, withTimes.length - MAX_BACKUPS).map(({ f }) => fs.unlink(path.join(BACKUP_DIR, f)))
  );
}

// ---------- uploads ----------

// SVG and HTML are deliberately excluded: they can carry scripts.
export const UPLOAD_TYPES: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "application/pdf": { ext: "pdf", magic: (b) => b.subarray(0, 5).toString("latin1") === "%PDF-" },
  "image/png": { ext: "png", magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" },
  "image/gif": { ext: "gif", magic: (b) => b.subarray(0, 4).toString("latin1") === "GIF8" },
};

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

/** Saves an uploaded file under a random name and returns its public URL. */
export async function storeUpload(file: File, allowed: string[]): Promise<string> {
  if (!allowed.includes(file.type)) {
    throw new Error(`File type not allowed (${file.type || "unknown"}).`);
  }
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`File must be between 1 byte and ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`);
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = UPLOAD_TYPES[file.type];
  if (!kind.magic(buf)) {
    throw new Error("The file's contents don't match its type.");
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const base = path.parse(file.name).name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  const name = `${base}-${randomBytes(6).toString("hex")}.${kind.ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf, { flag: "wx" });
  return `/files/${name}`;
}
