"use server";
import { projectSite17 } from "../site17/scene.server";
import { cookies, headers } from "next/headers";
import { bdCookieOptions } from "../cookie-policy";
import { recoverProgress } from "../actions";
import { getExpedition } from "../registry";
import { permits } from "../progress";
import { projectFieldArchive } from "../archive-catalog.server";
import { playtestCookie, playtestService } from "./context.server";
import { playtestEnabled } from "./runtime.server";
import { currentStage } from "./projection";
import type { PlaytestStatus, ReviewInput } from "./model";
async function context(id: string) {
  if (!playtestEnabled()) return null;
  const h = await headers(),
    origin = h.get("origin");
  if (!origin || new URL(origin).host !== h.get("host")) return null;
  const e = typeof id === "string" ? getExpedition(id) : null;
  if (!e) return null;
  const result = await recoverProgress(e.id);
  if (result.status !== "ok" || !result.snapshot) return null;
  const jar = await cookies();
  return {
    e,
    s: result.snapshot,
    jar,
    token: jar.get(playtestCookie(e.id))?.value,
    service: playtestService(),
  };
}
export async function playtestAction(
  id: string,
  action: "status" | "start" | "finish",
  review?: ReviewInput,
  checkpointId?: string,
): Promise<PlaytestStatus> {
  if (!playtestEnabled()) return { enabled: false };
  try {
    const c = await context(id);
    if (!c) return { enabled: false };
    let row = c.token ? await c.service.status(c.token, c.s.sessionId) : null;
    if (
      action === "start" &&
      (!row ||
        (row.status !== "ACTIVE" &&
          row.epochHash !== c.service.binding(c.s.epoch)))
    ) {
      const started = await c.service.start(
        c.s.sessionId,
        c.s.epoch,
        c.e.id,
        currentStage(c.e, c.s),
        c.s.progress.completed.length > 0 ||
          Object.keys(c.s.progress.hints).length > 0 ||
          c.s.progress.milestones.length > 0,
      );
      c.token = started.token;
      row = started.row;
      c.jar.set(playtestCookie(c.e.id), started.token, {
        ...bdCookieOptions(),
        maxAge: 30 * 86400,
      });
    } else if (action === "finish" && review && c.token) {
      await c.service.finish(c.token, c.s.sessionId, review);
      row = await c.service.status(c.token, c.s.sessionId);
    } else if (action !== "status" && action !== "start")
      return { enabled: true, message: "Registro de observação inválido." };
    if (
      row?.status === "ACTIVE" &&
      c.token &&
      typeof checkpointId === "string"
    ) {
      const cp = c.e.checkpoints.find((x) => x.id === checkpointId);
      if (cp && permits(cp.unlockRule, c.s.progress))
        await c.service.record(
          c.token,
          c.s.sessionId,
          c.s.epoch,
          "view:" + cp.id,
          [{ type: "CHECKPOINT_VIEWED", checkpointId: cp.id }],
        );
    }
    return {
      enabled: true,
      state: row?.status as PlaytestStatus["state"],
      label: row?.label,
      message:
        row && row.epochHash !== c.service.binding(c.s.epoch)
          ? "A investigação foi reiniciada. Encerre a observação anterior; inicie a próxima em uma nova investigação."
          : undefined,
    };
  } catch {
    return {
      enabled: true,
      message: "Observação indisponível. O progresso do jogo foi preservado.",
    };
  }
}
export async function observeArchive(id: string, entryId: string) {
  if (!playtestEnabled()) return;
  try {
    if (typeof entryId !== "string" || entryId.length > 80) return;
    const c = await context(id);
    if (!c?.token) return;
    if (
      !projectFieldArchive(c.s).entries.some(
        (e) => e.entryId === entryId && e.state === "AVAILABLE",
      )
    )
      return;
    await c.service.record(
      c.token,
      c.s.sessionId,
      c.s.epoch,
      "archive:" + entryId,
      [{ type: "ARCHIVE_ENTRY_OPENED", entryId }],
    );
  } catch {
    console.warn(
      JSON.stringify({ scope: "bd-playtest", event: "playtest_error" }),
    );
  }
}

export async function observeScene(
  id: string,
  type: "3D_OPENED" | "3D_CLOSED" | "3D_HOTSPOT_OPENED",
  interactionId: string,
  hotspotId?: string,
) {
  if (
    !playtestEnabled() ||
    !["3D_OPENED", "3D_CLOSED", "3D_HOTSPOT_OPENED"].includes(type) ||
    typeof interactionId !== "string" ||
    !/^[a-f0-9-]{36}$/.test(interactionId)
  )
    return;
  try {
    const c = await context(id);
    if (!c?.token) return;
    const scene = projectSite17(c.s);
    if (!scene) return;
    if (
      type === "3D_HOTSPOT_OPENED" &&
      !scene.hotspots.some((h) => h.id === hotspotId)
    )
      return;
    await c.service.record(
      c.token,
      c.s.sessionId,
      c.s.epoch,
      "scene:" + interactionId,
      [
        {
          type,
          sceneId: scene.sceneId,
          ...(type === "3D_HOTSPOT_OPENED" ? { hotspotId } : {}),
        },
      ],
    );
  } catch {
    console.warn(
      JSON.stringify({ scope: "bd-playtest", event: "playtest_error" }),
    );
  }
}
