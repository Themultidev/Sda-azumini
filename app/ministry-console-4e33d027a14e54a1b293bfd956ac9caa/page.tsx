import type { Metadata } from "next";
import { getAdminUser } from "@/lib/admin";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Secure Administration", robots: { index: false, follow: false, nocache: true } };

export default async function SecureAdminPage() {
  return <AdminDashboard initiallyAuthenticated={Boolean(await getAdminUser())} />;
}
