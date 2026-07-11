import type { Metadata } from "next";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { DownloadCard } from "@/components/client/DownloadCard";
import { clientDownloads } from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Downloads",
  description:
    "Central de downloads preparada para Android, iOS, Windows, macOS, Linux e Web.",
};

export default function ClientDownloadsPage() {
  return (
    <>
      <ClientPageHeader
        description="Central única para instaladores, web apps e versões por plataforma. Nesta Sprint os botões permanecem como placeholders seguros."
        title="Downloads"
      />
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {clientDownloads.map((download) => (
          <DownloadCard
            download={download}
            key={`${download.app}-${download.platform}`}
          />
        ))}
      </section>
    </>
  );
}
