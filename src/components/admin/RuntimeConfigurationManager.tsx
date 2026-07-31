"use client";

import { type FormEvent, useMemo, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

type Flag = {
  app?: { name: string };
  appId: string;
  description: string;
  enabled: boolean;
  id: string;
  key: string;
  kind: string;
  name: string;
  rolloutPercentage: number;
  rules?: unknown;
  status: string;
  version: number;
};
type Configuration = {
  app?: { name: string };
  appId: string;
  critical: boolean;
  enabled: boolean;
  id: string;
  key: string;
  name: string;
  value: unknown;
  valueType: string;
  version: number;
};

export function RuntimeConfigurationManager({
  apps,
  initialConfigurations,
  initialFlags,
}: {
  apps: { id: string; name: string }[];
  initialConfigurations: Configuration[];
  initialFlags: Flag[];
}) {
  const [flags, setFlags] = useState(initialFlags);
  const [configurations, setConfigurations] = useState(initialConfigurations);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const normalized = query.trim().toLowerCase();
  const visibleFlags = useMemo(
    () =>
      flags.filter((item) =>
        `${item.name} ${item.key} ${item.description}`
          .toLowerCase()
          .includes(normalized),
      ),
    [flags, normalized],
  );
  const visibleConfigurations = useMemo(
    () =>
      configurations.filter((item) =>
        `${item.name} ${item.key}`.toLowerCase().includes(normalized),
      ),
    [configurations, normalized],
  );

  async function mutate(path: string, method: string, body?: unknown) {
    const token = globalThis.localStorage?.getItem("nexact_access_token");
    const response = await fetch(path, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = (await response.json()) as {
      data?: unknown;
      error?: { message?: string };
      ok: boolean;
    };
    if (!response.ok)
      throw new Error(
        result.error?.message ?? "Não foi possível concluir a operação.",
      );
    return result.data;
  }

  async function toggleFlag(flag: Flag) {
    try {
      const updated = (await mutate("/api/admin/feature-flags", "PATCH", {
        enabled: !flag.enabled,
        id: flag.id,
        status: !flag.enabled ? "ACTIVE" : "INACTIVE",
      })) as Flag;
      setFlags((items) =>
        items.map((item) => (item.id === flag.id ? updated : item)),
      );
      setMessage(
        `Flag ${updated.key} ${updated.enabled ? "ativada" : "desativada"}.`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Falha ao alterar flag.",
      );
    }
  }

  async function showHistory(
    kind: "featureFlagId" | "remoteConfigurationId",
    id: string,
  ) {
    try {
      const history = (await mutate(
        `/api/admin/configuration-history?${kind}=${encodeURIComponent(id)}`,
        "GET",
      )) as { action: string; createdAt: string }[];
      setMessage(
        history.length
          ? history
              .map(
                (item) =>
                  `${item.action} · ${new Date(item.createdAt).toLocaleString("pt-BR")}`,
              )
              .join(" | ")
          : "Nenhuma alteração registrada.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Falha ao consultar histórico.",
      );
    }
  }

  async function createFlag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const created = (await mutate("/api/admin/feature-flags", "POST", {
        appId: data.get("appId"),
        description: data.get("description"),
        enabled: false,
        key: data.get("key"),
        kind: data.get("kind"),
        name: data.get("name"),
        rolloutPercentage: Number(data.get("rolloutPercentage")),
        rules: JSON.parse(String(data.get("rules") || "{}")),
        status: "DRAFT",
      })) as Flag;
      setFlags((items) => [created, ...items]);
      form.reset();
      setMessage(`Flag ${created.key} criada como rascunho.`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Falha ao criar flag.",
      );
    }
  }

  async function createConfiguration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const valueType = String(data.get("valueType"));
      const raw = String(data.get("value"));
      const value = valueType === "STRING" ? raw : JSON.parse(raw);
      const created = (await mutate(
        "/api/admin/remote-configurations",
        "POST",
        {
          appId: data.get("appId"),
          description: data.get("description"),
          key: data.get("key"),
          name: data.get("name"),
          rules: JSON.parse(String(data.get("rules") || "{}")),
          value,
          valueType,
        },
      )) as Configuration;
      setConfigurations((items) => [created, ...items]);
      form.reset();
      setMessage(`Configuração ${created.key} publicada.`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Falha ao criar configuração.",
      );
    }
  }

  async function updateConfiguration(
    event: FormEvent<HTMLFormElement>,
    item: Configuration,
  ) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const raw = String(data.get("value"));
      const value = item.valueType === "STRING" ? raw : JSON.parse(raw);
      const updated = (await mutate(
        "/api/admin/remote-configurations",
        "PATCH",
        { id: item.id, value, valueType: item.valueType },
      )) as Configuration;
      setConfigurations((items) =>
        items.map((candidate) =>
          candidate.id === item.id ? updated : candidate,
        ),
      );
      setMessage(
        `Configuração ${updated.key} atualizada para v${updated.version}.`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Falha ao editar configuração.",
      );
    }
  }

  return (
    <>
      <Card className="mt-6">
        <label className="grid gap-2 text-sm font-semibold text-content-secondary">
          Pesquisar flags e parâmetros
          <Input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nome, chave ou descrição"
            value={query}
          />
        </label>
        {message ? (
          <p
            className="mt-3 rounded-xl bg-brand-50 p-3 text-sm text-brand-800"
            role="status"
          >
            {message}
          </p>
        ) : null}
      </Card>
      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="font-bold">Criar Feature Flag</h2>
          <form
            className="mt-4 grid gap-3"
            onSubmit={(event) => void createFlag(event)}
          >
            <ResourceSelect apps={apps} name="appId" />
            <Input name="name" placeholder="Nome" required />
            <Input name="key" placeholder="chave.da.flag" required />
            <Input
              name="description"
              placeholder="Descrição e finalidade"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                className="min-h-11 rounded-md border border-slate-300 bg-white px-3 text-sm"
                defaultValue="PERMANENT"
                name="kind"
              >
                <option>PERMANENT</option>
                <option>TEMPORARY</option>
                <option>EXPERIMENTAL</option>
                <option>INTERNAL</option>
                <option>TEST</option>
              </select>
              <Input
                defaultValue="100"
                max="100"
                min="0"
                name="rolloutPercentage"
                type="number"
              />
            </div>
            <Input
              defaultValue="{}"
              name="rules"
              placeholder='{"channels":["beta"]}'
            />
            <Button type="submit">Criar rascunho</Button>
          </form>
        </Card>
        <Card>
          <h2 className="font-bold">Publicar parâmetro remoto</h2>
          <form
            className="mt-4 grid gap-3"
            onSubmit={(event) => void createConfiguration(event)}
          >
            <ResourceSelect apps={apps} name="appId" />
            <Input name="name" placeholder="Nome" required />
            <Input name="key" placeholder="parametro.remoto" required />
            <Input
              name="description"
              placeholder="Descrição e finalidade"
              required
            />
            <select
              className="min-h-11 rounded-md border border-slate-300 bg-white px-3 text-sm"
              defaultValue="STRING"
              name="valueType"
            >
              <option>STRING</option>
              <option>BOOLEAN</option>
              <option>NUMBER</option>
              <option>LIST</option>
              <option>OBJECT</option>
            </select>
            <Input
              name="value"
              placeholder='Valor ou JSON: ["a","b"]'
              required
            />
            <Input
              defaultValue="{}"
              name="rules"
              placeholder='{"version":{"min":"1.0.0"}}'
            />
            <Button type="submit">Publicar configuração</Button>
          </form>
        </Card>
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-lg font-bold">Feature Flags</h2>
            <p className="mt-1 text-sm text-content-secondary">
              Ativação, rollout e regras por contexto.
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {visibleFlags.map((flag) => (
              <article className="p-5" key={flag.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={flag.enabled ? "success" : "secondary"}>
                    {flag.enabled ? "ativa" : "inativa"}
                  </Badge>
                  <Badge variant="outline">{flag.kind.toLowerCase()}</Badge>
                  <Badge variant="primary">{flag.rolloutPercentage}%</Badge>
                </div>
                <h3 className="mt-3 font-semibold">{flag.name}</h3>
                <code className="text-xs text-content-muted">
                  {flag.key} · v{flag.version}
                </code>
                <p className="mt-2 text-sm text-content-secondary">
                  {flag.description}
                </p>
                <div className="mt-4 flex gap-2">
                  <Button
                    onClick={() => void toggleFlag(flag)}
                    size="sm"
                    type="button"
                  >
                    {flag.enabled ? "Desativar" : "Ativar"}
                  </Button>
                  <Button
                    onClick={() => void showHistory("featureFlagId", flag.id)}
                    size="sm"
                    type="button"
                    variant="secondary"
                  >
                    Histórico
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </Card>
        <Card className="overflow-hidden p-0">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-lg font-bold">Configuração remota</h2>
            <p className="mt-1 text-sm text-content-secondary">
              Valores tipados, versionados e entregues por snapshot.
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {visibleConfigurations.map((item) => (
              <article className="p-5" key={item.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={item.enabled ? "success" : "secondary"}>
                    {item.enabled ? "publicada" : "inativa"}
                  </Badge>
                  <Badge variant="outline">
                    {item.valueType.toLowerCase()}
                  </Badge>
                  {item.critical ? (
                    <Badge variant="danger">crítica</Badge>
                  ) : null}
                </div>
                <h3 className="mt-3 font-semibold">{item.name}</h3>
                <code className="text-xs text-content-muted">
                  {item.key} · v{item.version}
                </code>
                <pre className="mt-3 overflow-auto rounded-xl bg-slate-950 p-3 text-xs text-cyan-100">
                  {JSON.stringify(item.value, null, 2)}
                </pre>
                <form
                  className="mt-4 flex gap-2"
                  onSubmit={(event) => void updateConfiguration(event, item)}
                >
                  <Input
                    aria-label={`Editar ${item.key}`}
                    defaultValue={
                      typeof item.value === "string"
                        ? item.value
                        : JSON.stringify(item.value)
                    }
                    name="value"
                  />
                  <Button size="sm" type="submit">
                    Salvar
                  </Button>
                  <Button
                    onClick={() =>
                      void showHistory("remoteConfigurationId", item.id)
                    }
                    size="sm"
                    type="button"
                    variant="secondary"
                  >
                    Histórico
                  </Button>
                </form>
              </article>
            ))}
          </div>
        </Card>
      </section>
    </>
  );
}

function ResourceSelect({
  apps,
  name,
}: {
  apps: { id: string; name: string }[];
  name: string;
}) {
  return (
    <select
      className="min-h-11 rounded-md border border-slate-300 bg-white px-3 text-sm"
      name={name}
      required
    >
      <option value="">Selecione o produto</option>
      {apps.map((app) => (
        <option key={app.id} value={app.id}>
          {app.name}
        </option>
      ))}
    </select>
  );
}
