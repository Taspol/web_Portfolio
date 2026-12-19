"use server";

import { revalidatePath } from "next/cache";
import {
  allowLoginAttempt,
  checkPassword,
  clearLoginAttempts,
  createSession,
  destroySession,
  requireAdmin,
} from "@/lib/admin/auth";
import { saveContent, storeUpload, VersionConflictError } from "@/lib/content/store";
import type { SiteContent } from "@/lib/content/types";

export type LoginState = { error?: string; ok?: boolean };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!(await allowLoginAttempt())) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    // Slow down guessing a little more.
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Wrong password." };
  }
  await clearLoginAttempts();
  await createSession();
  return { ok: true };
}

export async function logout() {
  await destroySession();
}

export type SaveResult =
  | { ok: true; content: SiteContent }
  | { ok: false; error: string };

export async function saveSiteContent(content: unknown, baseVersion: number): Promise<SaveResult> {
  try {
    await requireAdmin();
    const saved = await saveContent(content, baseVersion);
    revalidatePath("/", "layout");
    return { ok: true, content: saved };
  } catch (err) {
    if (err instanceof VersionConflictError) return { ok: false, error: err.message };
    console.error("[admin] save failed:", err);
    return { ok: false, error: err instanceof Error ? err.message : "Save failed." };
  }
}

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

export async function uploadFile(formData: FormData): Promise<UploadResult> {
  try {
    await requireAdmin();
    const file = formData.get("file");
    const kind = formData.get("kind");
    if (!(file instanceof File)) return { ok: false, error: "No file received." };
    const allowed =
      kind === "pdf"
        ? ["application/pdf"]
        : ["image/png", "image/jpeg", "image/webp", "image/gif"];
    return { ok: true, url: await storeUpload(file, allowed) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Upload failed." };
  }
}
