import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminConfig, isAdmin } from "@/lib/admin/auth";
import { getContent } from "@/lib/content/store";
import LoginForm from "./LoginForm";
import AdminEditor from "./AdminEditor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Content manager",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!adminConfig().enabled) notFound();

  if (!(await isAdmin())) {
    return <LoginForm />;
  }

  return <AdminEditor initial={await getContent()} />;
}
