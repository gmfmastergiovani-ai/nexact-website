import type { EvaluationContext, TargetingRules } from "./schemas";

function compareVersions(left: string, right: string) {
  const a = left.split(/[.+-]/).map((part) => Number.parseInt(part, 10) || 0);
  const b = right.split(/[.+-]/).map((part) => Number.parseInt(part, 10) || 0);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    if ((a[index] ?? 0) !== (b[index] ?? 0)) {
      return (a[index] ?? 0) > (b[index] ?? 0) ? 1 : -1;
    }
  }
  return 0;
}

function overlaps(left: string[], right: string[]) {
  return left.some((item) => right.includes(item));
}

export function matchesTargetingRules(
  rules: TargetingRules | null | undefined,
  context: EvaluationContext,
) {
  if (!rules) return true;
  if (rules.channels?.length && !rules.channels.includes(context.channel))
    return false;
  if (rules.groups?.length && !overlaps(rules.groups, context.groups))
    return false;
  if (
    rules.licenseTypes?.length &&
    (!context.licenseType || !rules.licenseTypes.includes(context.licenseType))
  )
    return false;
  if (
    rules.organizations?.length &&
    (!context.organizationId ||
      !rules.organizations.includes(context.organizationId))
  )
    return false;
  if (
    rules.regions?.length &&
    (!context.region || !rules.regions.includes(context.region))
  )
    return false;
  if (
    rules.users?.length &&
    (!context.userId || !rules.users.includes(context.userId))
  )
    return false;
  if (
    rules.version?.min &&
    compareVersions(context.version, rules.version.min) < 0
  )
    return false;
  if (
    rules.version?.max &&
    compareVersions(context.version, rules.version.max) > 0
  )
    return false;
  return true;
}

export function isInRollout(key: string, subject: string, percentage: number) {
  if (percentage <= 0) return false;
  if (percentage >= 100) return true;
  let hash = 2166136261;
  for (const char of `${key}:${subject}`) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 100 < percentage;
}
