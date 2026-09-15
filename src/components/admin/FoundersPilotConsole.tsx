"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import type { FoundersPilotInterestRow } from "@/server/founders";

type ApiListResponse = {
  data?: {
    data: FoundersPilotInterestRow[];
    total: number;
  };
  error?: {
    message: string;
  };
  ok: boolean;
};

const getAdminApiErrorMessage = (
  response: Response,
  fallbackMessage: string,
) => {
  if (response.status === 401) {
    return fallbackMessage || "Autenticação necessária ou token inválido.";
  }

  if (response.status === 403) {
    return (
      fallbackMessage ||
      "Conta autenticada, mas sem permissão para acessar este recurso."
    );
  }

  if (response.status >= 500) {
    return (
      fallbackMessage ||
      "Erro operacional ao integrar com a Platform API. Tente novamente em instantes."
    );
  }

  return fallbackMessage;
};

const statusLabels: Record<FoundersPilotInterestRow["status"], string> = {
  ARCHIVED: "Arquivado",
  CONTACTED: "Contatado",
  CONVERTED_TO_APPLICATION: "Convertido",
  INTERESTED: "Interessado",
  INVITED_TO_PILOT: "Convidado",
};

const statusVariants: Record<
  FoundersPilotInterestRow["status"],
  "danger" | "outline" | "primary" | "secondary" | "success"
> = {
  ARCHIVED: "secondary",
  CONTACTED: "outline",
  CONVERTED_TO_APPLICATION: "success",
  INTERESTED: "primary",
  INVITED_TO_PILOT: "outline",
};

const normalizeAccessTokenInput = (value: string) =>
  value.replace(/^Bearer\s+/i, "").trim();

export function FoundersPilotConsole() {
  const [token, setToken] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [rows, setRows] = useState<FoundersPilotInterestRow[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const statusOptions = useMemo(
    () =>
      Object.entries(statusLabels) as Array<
        [FoundersPilotInterestRow["status"], string]
      >,
    [],
  );

  async function loadInterests() {
    setLoading(true);
    setMessage("");

    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (status) params.set("status", status);
      const accessToken = normalizeAccessTokenInput(token);

      const response = await fetch(`/api/admin/founders/interests?${params}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const payload = (await response.json()) as ApiListResponse;

      if (!payload.ok || !payload.data) {
        throw new Error(
          getAdminApiErrorMessage(
            response,
            payload.error?.message ?? "Não foi possível carregar a lista.",
          ),
        );
      }

      setRows(payload.data.data);
      setMessage(`${payload.data.total} interesse(s) encontrado(s).`);
    } catch (error) {
      setRows([]);
      setMessage(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  async function runAction(
    interestId: string,
    action: "archive" | "convert" | "invite",
  ) {
    if (
      action === "archive" &&
      !window.confirm(
        "Arquivar este registro da Interest List?\n\nO registro permanecerá no histórico, mas deixará de aparecer na lista operacional padrão.",
      )
    ) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/founders/interests/${interestId}/${action}`,
        {
          body: JSON.stringify({ operationalNote: note }),
          headers: {
            Authorization: `Bearer ${normalizeAccessTokenInput(token)}`,
            "Content-Type": "application/json",
          },
          method: "POST",
        },
      );
      const payload = (await response.json()) as {
        data?: { duplicate?: boolean };
        error?: { message: string };
        ok: boolean;
      };

      if (!payload.ok) {
        throw new Error(
          getAdminApiErrorMessage(
            response,
            payload.error?.message ?? "Ação não concluída.",
          ),
        );
      }

      setMessage(
        action === "invite"
          ? payload.data?.duplicate
            ? "Convite já registrado anteriormente. Nenhum número, HOLD ou admissão foi criado."
            : "Convite enviado para o Controlled Pilot. Nenhum número, HOLD ou admissão foi criado."
          : action === "archive"
            ? payload.data?.duplicate
              ? "Registro já estava arquivado. Nenhuma alteração adicional foi aplicada."
              : "Registro arquivado com segurança. O histórico foi preservado."
            : payload.data?.duplicate
              ? "Conversão idempotente: a candidatura controlada já existia."
              : "Interesse convertido em candidatura controlada. A admissão permanece manual.",
      );
      await loadInterests();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr_0.8fr]">
        <div>
          <Label htmlFor="founders-admin-token">Token administrativo</Label>
          <Input
            id="founders-admin-token"
            onChange={(event) => setToken(event.target.value)}
            placeholder="Bearer token do NEXACT ID"
            type="password"
            value={token}
          />
        </div>
        <div>
          <Label htmlFor="founders-admin-search">Pesquisa</Label>
          <Input
            id="founders-admin-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nome, e-mail ou área"
            value={query}
          />
        </div>
        <div>
          <Label htmlFor="founders-admin-status">Status</Label>
          <select
            className="min-h-11 w-full rounded-md border border-slate-300 bg-white/95 px-3.5 py-2.5 text-base text-content-primary shadow-xs transition duration-250 hover:border-slate-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100"
            id="founders-admin-status"
            onChange={(event) => setStatus(event.target.value)}
            value={status}
          >
            <option value="">Operacionais</option>
            {statusOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <Label htmlFor="founders-admin-note">Notas operacionais mínimas</Label>
        <Textarea
          id="founders-admin-note"
          onChange={(event) => setNote(event.target.value)}
          placeholder="Ex.: contato validado manualmente; avançar para conversa inicial."
          value={note}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button disabled={!token.trim() || loading} onClick={loadInterests}>
          {loading ? "Carregando..." : "Carregar Interest List"}
        </Button>
        <p className="text-sm text-content-secondary" role="status">
          {message ||
            "Nenhum dado pessoal é exibido sem autenticação administrativa."}
        </p>
      </div>

      <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-[0.16em] text-content-muted">
            <tr>
              <th className="px-5 py-4">Nome</th>
              <th className="px-5 py-4">Área</th>
              <th className="px-5 py-4">Data de interesse</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Origem</th>
              <th className="px-5 py-4">Notas</th>
              <th className="px-5 py-4">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {rows.length ? (
              rows.map((row) => (
                <tr
                  className="align-top transition hover:bg-brand-50/40"
                  key={row.id}
                >
                  <td className="px-5 py-4">
                    <p className="font-bold text-content-primary">{row.name}</p>
                    <p className="mt-1 text-xs text-content-muted">
                      {row.email}
                    </p>
                    {row.existingFounder ? (
                      <p className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        Já é Founder · {row.existingFounder.display}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-5 py-4 text-content-secondary">
                    {row.area}
                  </td>
                  <td className="px-5 py-4 text-content-secondary">
                    {new Intl.DateTimeFormat("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(row.createdAt))}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={statusVariants[row.status]}>
                      {statusLabels[row.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-content-secondary">
                    {row.origin}
                    <span className="mt-1 block text-xs text-content-muted">
                      {row.source}
                    </span>
                  </td>
                  <td className="max-w-xs px-5 py-4 text-content-secondary">
                    {row.notes.length ? row.notes.join(" · ") : "Sem notas."}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-2">
                      {row.existingFounder ? (
                        <span className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                          Founder ativo / ingresso bloqueado
                        </span>
                      ) : (
                        <>
                          <Button
                            disabled={loading || row.status === "ARCHIVED"}
                            onClick={() => void runAction(row.id, "invite")}
                            size="sm"
                          >
                            Convidar para piloto
                          </Button>
                          <Button
                            disabled={
                              loading ||
                              row.status === "ARCHIVED" ||
                              row.status === "CONVERTED_TO_APPLICATION"
                            }
                            onClick={() => void runAction(row.id, "convert")}
                            size="sm"
                            variant="outline"
                          >
                            Converter em candidatura
                          </Button>
                        </>
                      )}
                      <Button
                        disabled={
                          loading ||
                          row.status === "ARCHIVED" ||
                          row.status === "CONVERTED_TO_APPLICATION"
                        }
                        onClick={() => void runAction(row.id, "archive")}
                        size="sm"
                        variant="ghost"
                      >
                        Arquivar
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="px-5 py-10 text-center text-content-secondary"
                  colSpan={7}
                >
                  Carregue a Interest List com um token administrativo para
                  iniciar a seleção manual do Pilot Batch 01.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
