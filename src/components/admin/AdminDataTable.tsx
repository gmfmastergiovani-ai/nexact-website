import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { AdminTableRow } from "@/data/admin";

type AdminDataTableProps = {
  rows: readonly AdminTableRow[];
  title: string;
};

export function AdminDataTable({ rows, title }: AdminDataTableProps) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="text-lg font-bold text-content-primary">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-[0.18em] text-content-muted">
            <tr>
              <th className="px-6 py-4">Nome</th>
              <th className="px-6 py-4">Responsável</th>
              <th className="px-6 py-4">Meta</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {rows.map((row) => (
              <tr className="transition hover:bg-brand-50/40" key={row.id}>
                <td className="px-6 py-4 font-semibold text-content-primary">
                  {row.name}
                </td>
                <td className="px-6 py-4 text-content-secondary">
                  {row.owner}
                </td>
                <td className="px-6 py-4 text-content-secondary">{row.meta}</td>
                <td className="px-6 py-4">
                  <Badge
                    variant={row.status === "Atenção" ? "danger" : "outline"}
                  >
                    {row.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
