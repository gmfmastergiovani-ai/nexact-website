import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Área do Cliente",
  robots: { index: false, follow: false },
};

export default function ClientPage() {
  redirect("/cliente/dashboard");
}
