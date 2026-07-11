import type { Metadata } from "next";
import { NotFoundContent } from "@/components/page/NotFoundContent";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: false },
};
export default function ExplicitNotFoundPage() {
  return <NotFoundContent />;
}
