"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { logout, saveSiteContent, uploadFile } from "./actions";
import {
  SKILL_ICONS,
  type Award,
  type Experience,
  type Language,
  type Project,
  type SiteContent,
  type SkillCategory,
} from "@/lib/content/types";

const TABS = ["Education & scores", "Experience", "Projects", "Awards", "Skills", "About", "CV"] as const;
type Tab = (typeof TABS)[number];

const input =
  "w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-600 outline-none";
const btn =
  "px-3 py-1.5 rounded-lg text-sm font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40";

export default function AdminEditor({ initial }: { initial: SiteContent }) {
  const router = useRouter();
  const [content, setContent] = useState(initial);
  const [baseVersion, setBaseVersion] = useState(initial.version);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<Tab>("Education & scores");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setContent((c) => ({ ...c, [key]: value }));
    setDirty(true);
    setStatus(null);
  }

  async function save() {
    setSaving(true);
    setStatus(null);
    const res = await saveSiteContent(content, baseVersion);
    setSaving(false);
    if (res.ok) {
      setContent(res.content);
      setBaseVersion(res.content.version);
      setDirty(false);
      setStatus({ kind: "ok", text: "Saved. The live site is updated." });
    } else {
      setStatus({ kind: "error", text: res.error });
    }
  }

  async function doLogout() {
    if (dirty && !confirm("You have unsaved changes. Log out anyway?")) return;
    await logout();
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <header className="sticky top-0 z-20 bg-white/90 dark:bg-zinc-900/90 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <h1 className="font-semibold mr-auto">Content manager</h1>
          {status && (
            <span className={status.kind === "ok" ? "text-sm text-green-600" : "text-sm text-red-600"}>
              {status.text}
            </span>
          )}
          {dirty && !status && <span className="text-sm text-amber-600">Unsaved changes</span>}
          <a href="/" target="_blank" rel="noreferrer" className={btn}>
            View site
          </a>
          <button onClick={doLogout} className={btn}>
            Log out
          </button>
          <button
            onClick={save}
            disabled={!dirty || saving}
            className="px-4 py-1.5 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
        <nav className="max-w-5xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-2 text-sm whitespace-nowrap border-b-2 ${
                tab === t
                  ? "border-blue-600 text-blue-600 font-medium"
                  : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {tab === "Education & scores" && (
          <>
            <Card title="Education">
              <Grid>
                <Field label="Degree">
                  <Text value={content.education.degree} onChange={(v) => update("education", { ...content.education, degree: v })} />
                </Field>
                <Field label="University / school">
                  <Text value={content.education.school} onChange={(v) => update("education", { ...content.education, school: v })} />
                </Field>
                <Field label="Note (e.g. expected graduation)">
                  <Text value={content.education.note} onChange={(v) => update("education", { ...content.education, note: v })} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Grade label">
                    <Text value={content.education.gpaLabel} onChange={(v) => update("education", { ...content.education, gpaLabel: v })} />
                  </Field>
                  <Field label="Grade">
                    <Text value={content.education.gpa} onChange={(v) => update("education", { ...content.education, gpa: v })} />
                  </Field>
                </div>
              </Grid>
            </Card>
            <ListEditor<Language>
              title="Languages & test scores"
              items={content.languages}
              onChange={(v) => update("languages", v)}
              newItem={() => ({ name: "", level: "", testScore: "" })}
              label={(l) => l.name || "New language"}
              render={(l, set) => (
                <Grid cols={3}>
                  <Field label="Language">
                    <Text value={l.name} onChange={(v) => set({ ...l, name: v })} />
                  </Field>
                  <Field label="Level">
                    <Text value={l.level} onChange={(v) => set({ ...l, level: v })} placeholder="Native / Working Proficiency / HSK3" />
                  </Field>
                  <Field label="Test score (optional)">
                    <Text value={l.testScore} onChange={(v) => set({ ...l, testScore: v })} placeholder="TOEIC: 725" />
                  </Field>
                </Grid>
              )}
            />
          </>
        )}

        {tab === "Experience" && (
          <ListEditor<Experience>
            title="Experience"
            items={content.experiences}
            onChange={(v) => update("experiences", v)}
            newItem={() => ({ role: "", company: "", period: "", description: "", skills: [] })}
            label={(e) => [e.role, e.company].filter(Boolean).join(" @ ") || "New experience"}
            render={(e, set) => (
              <Grid>
                <Field label="Role">
                  <Text value={e.role} onChange={(v) => set({ ...e, role: v })} />
                </Field>
                <Field label="Company">
                  <Text value={e.company} onChange={(v) => set({ ...e, company: v })} />
                </Field>
                <Field label="Period">
                  <Text value={e.period} onChange={(v) => set({ ...e, period: v })} placeholder="May – Aug 2025" />
                </Field>
                <Field label="Skills (comma separated)">
                  <Tags value={e.skills} onChange={(v) => set({ ...e, skills: v })} />
                </Field>
                <Field label="Description" wide>
                  <Area value={e.description} onChange={(v) => set({ ...e, description: v })} />
                </Field>
              </Grid>
            )}
          />
        )}

        {tab === "Projects" && (
          <ListEditor<Project>
            title="Projects"
            items={content.projects}
            onChange={(v) => update("projects", v)}
            newItem={() => ({ title: "", description: "", tech: [], github: "", demo: "", achievement: "" })}
            label={(p) => p.title || "New project"}
            render={(p, set) => (
              <Grid>
                <Field label="Title">
                  <Text value={p.title} onChange={(v) => set({ ...p, title: v })} />
                </Field>
                <Field label="Achievement badge (optional)">
                  <Text value={p.achievement} onChange={(v) => set({ ...p, achievement: v })} />
                </Field>
                <Field label="GitHub URL (optional)">
                  <Text value={p.github} onChange={(v) => set({ ...p, github: v })} placeholder="https://github.com/…" />
                </Field>
                <Field label="Demo URL (optional)">
                  <Text value={p.demo} onChange={(v) => set({ ...p, demo: v })} placeholder="https://…" />
                </Field>
                <Field label="Tech (comma separated)" wide>
                  <Tags value={p.tech} onChange={(v) => set({ ...p, tech: v })} />
                </Field>
                <Field label="Description" wide>
                  <Area value={p.description} onChange={(v) => set({ ...p, description: v })} />
                </Field>
              </Grid>
            )}
          />
        )}

        {tab === "Awards" && (
          <ListEditor<Award>
            title="Awards & certificates"
            items={content.awards}
            onChange={(v) => update("awards", v)}
            newItem={() => ({ title: "", event: "", description: "", image: "" })}
            label={(a) => a.event || a.title || "New award"}
            render={(a, set) => (
              <Grid>
                <Field label="Badge (e.g. 1st Place)">
                  <Text value={a.title} onChange={(v) => set({ ...a, title: v })} />
                </Field>
                <Field label="Event / certificate name">
                  <Text value={a.event} onChange={(v) => set({ ...a, event: v })} />
                </Field>
                <Field label="Description" wide>
                  <Area value={a.description} onChange={(v) => set({ ...a, description: v })} rows={2} />
                </Field>
                <Field label="Image" wide>
                  <UploadField value={a.image} onChange={(v) => set({ ...a, image: v })} kind="image" />
                </Field>
              </Grid>
            )}
          />
        )}

        {tab === "Skills" && (
          <ListEditor<SkillCategory>
            title="Skill categories"
            items={content.skills}
            onChange={(v) => update("skills", v)}
            newItem={() => ({ title: "", description: "", icon: "code" })}
            label={(s) => s.title || "New category"}
            render={(s, set) => (
              <Grid>
                <Field label="Title">
                  <Text value={s.title} onChange={(v) => set({ ...s, title: v })} />
                </Field>
                <Field label="Icon">
                  <select
                    className={input}
                    value={s.icon}
                    onChange={(e) => set({ ...s, icon: e.target.value as SkillCategory["icon"] })}
                  >
                    {SKILL_ICONS.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Items" wide>
                  <Area value={s.description} onChange={(v) => set({ ...s, description: v })} rows={2} />
                </Field>
              </Grid>
            )}
          />
        )}

        {tab === "About" && (
          <Card title="About me">
            <div className="space-y-4">
              <Field label="Headline under your name">
                <Text value={content.about.headline} onChange={(v) => update("about", { ...content.about, headline: v })} />
              </Field>
              <Field label="Paragraphs (leave a blank line between paragraphs)">
                <Area
                  rows={10}
                  value={content.about.paragraphs.join("\n\n")}
                  onChange={(v) => update("about", { ...content.about, paragraphs: v.split(/\n\s*\n/) })}
                />
              </Field>
            </div>
          </Card>
        )}

        {tab === "CV" && (
          <Card title="CV / Resume">
            <div className="space-y-4">
              <Field label="CV file (PDF)">
                <UploadField value={content.cv.url} onChange={(v) => update("cv", { ...content.cv, url: v })} kind="pdf" />
              </Field>
              <Field label="File name visitors get when downloading">
                <Text value={content.cv.downloadName} onChange={(v) => update("cv", { ...content.cv, downloadName: v })} />
              </Field>
              <p className="text-sm text-zinc-500">
                After uploading a new PDF, click <b>Save changes</b> to publish it.
              </p>
            </div>
          </Card>
        )}

        <p className="text-xs text-zinc-400">
          Version {baseVersion}
          {content.updatedAt !== "1970-01-01T00:00:00.000Z" && ` · last saved ${new Date(content.updatedAt).toLocaleString()}`}
        </p>
      </main>
    </div>
  );
}

// ---------- building blocks ----------

function Card({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

function Grid({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 }) {
  return <div className={`grid gap-3 ${cols === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>{children}</div>;
}

function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "md:col-span-full" : ""}`}>
      <span className="block text-xs font-medium text-zinc-500 mb-1">{label}</span>
      {children}
    </label>
  );
}

function Text({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <input className={input} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

function Area({ value, onChange, rows = 4 }: { value: string; onChange: (v: string) => void; rows?: number }) {
  return <textarea className={input} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />;
}

function Tags({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <input
      className={input}
      value={value.join(", ")}
      onChange={(e) => onChange(e.target.value.split(",").map((s) => s.trimStart()))}
    />
  );
}

function UploadField({ value, onChange, kind }: { value: string; onChange: (v: string) => void; kind: "image" | "pdf" }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    const fd = new FormData();
    fd.set("file", file);
    fd.set("kind", kind);
    const res = await uploadFile(fd);
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
    if (res.ok) onChange(res.url);
    else setError(res.error);
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input className={input} value={value} onChange={(e) => onChange(e.target.value)} placeholder="/files/… or https://…" />
        <button type="button" className={btn} disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? "Uploading…" : "Upload"}
        </button>
        <input
          ref={fileRef}
          type="file"
          hidden
          accept={kind === "pdf" ? "application/pdf" : "image/png,image/jpeg,image/webp,image/gif"}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {value && kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="h-24 rounded border border-zinc-200 dark:border-zinc-700 object-contain bg-zinc-100 dark:bg-zinc-800" />
      )}
      {value && kind === "pdf" && (
        <a href={value} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">
          Open current PDF
        </a>
      )}
    </div>
  );
}

function ListEditor<T>({
  title,
  items,
  onChange,
  newItem,
  label,
  render,
}: {
  title: string;
  items: T[];
  onChange: (items: T[]) => void;
  newItem: () => T;
  label: (item: T) => string;
  render: (item: T, set: (item: T) => void) => ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);

  function move(i: number, dir: -1 | 1) {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
    if (open === i) setOpen(i + dir);
  }

  return (
    <Card
      title={`${title} (${items.length})`}
      actions={
        <button
          className={btn}
          onClick={() => {
            onChange([newItem(), ...items]);
            setOpen(0);
          }}
        >
          + Add
        </button>
      }
    >
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <div className="flex items-center gap-2 px-3 py-2">
              <button className="flex-1 text-left text-sm font-medium truncate" onClick={() => setOpen(open === i ? null : i)}>
                <span className="text-zinc-400 mr-2">{open === i ? "▾" : "▸"}</span>
                {label(item)}
              </button>
              <button className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">
                ↑
              </button>
              <button className={btn} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">
                ↓
              </button>
              <button
                className={`${btn} text-red-600`}
                onClick={() => {
                  if (!confirm(`Delete "${label(item)}"?`)) return;
                  onChange(items.filter((_, j) => j !== i));
                  setOpen(null);
                }}
              >
                Delete
              </button>
            </div>
            {open === i && (
              <div className="px-3 pb-3 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                {render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}
              </div>
            )}
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-zinc-500">Nothing here yet.</li>}
      </ul>
    </Card>
  );
}
