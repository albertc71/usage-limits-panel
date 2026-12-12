import type { PanelQuotaProvider, PanelQuotaWindow } from "@infinitary/contracts";
import type { LogoId } from "./logos";

const MINUTE = 60_000;
export const CLOCK_INTERVAL_MS = MINUTE;

// Use the viewer's time zone for both the date and the weekday, including at midnight.
const localOptions: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
};
const localTime = new Intl.DateTimeFormat("en-GB", localOptions);
// The zone distinguishes repeated local times when the clocks go back.
const localDetail = new Intl.DateTimeFormat("en-GB", {
  ...localOptions, weekday: "long", year: "numeric", timeZoneName: "short",
});

function isAntigravity(provider: PanelQuotaProvider) {
  return /^(google-)?antigravity$/i.test(provider.provider) || /^antigravity$/i.test(provider.label);
}

/** Antigravity accounts lead; every other account keeps the reading's order. */
export function antigravityFirst(providers: PanelQuotaProvider[]) {
  return [...providers.filter(isAntigravity), ...providers.filter((provider) => !isAntigravity(provider))];
}

export function providerName(provider: PanelQuotaProvider) {
  // A budget or custom connection can have an arbitrary internal provider id.
  return provider.label.trim() || "Unknown provider";
}

/** The mark drawn in place of the provider's name; none for a provider without one. */
export function providerLogo(provider: PanelQuotaProvider): LogoId | undefined {
  if (isAntigravity(provider)) return "antigravity";
  const id = provider.provider.toLowerCase();
  if (id === "claude" || id === "anthropic" || id === "anthropic-claude") return "claude";
  if (id === "codex" || id === "openai" || id === "openai-codex") return "openai";
  if (id === "grok" || id === "xai") return "grok";
  return undefined;
}

/** The provider and its account, for the tooltip and the screen reader. */
export function providerTitle(provider: PanelQuotaProvider) {
  const name = providerName(provider);
  return provider.accountLabel ? `${name} · ${provider.accountLabel}` : name;
}

/** The account is written beside the mark only when two accounts would otherwise share one. */
export function sharedAccountLabel(provider: PanelQuotaProvider, accounts: PanelQuotaProvider[]) {
  const multiple = accounts.some((account) => account !== provider && providerLogo(account) === providerLogo(provider)
    && providerName(account) === providerName(provider));
  return multiple ? provider.accountLabel : undefined;
}

export function noWindowText(provider: PanelQuotaProvider) {
  if (provider.detail) return provider.detail;
  if (provider.status === "auth_required") return "Sign in again to see limits.";
  if (provider.status === "rate_limited") return "The limits reading was rate limited.";
  if (provider.status === "not_measured") return "No allowance windows are measured for this sign-in.";
  return "No allowance reading available.";
}

export function readingAge(measuredAt: number | undefined, now: number) {
  if (!validTime(measuredAt)) return "Last reading · age unavailable";
  const minutes = Math.max(0, Math.floor((now - measuredAt) / MINUTE));
  if (minutes < 1) return "As of just now";
  if (minutes < 60) return `As of ${minutes}m ago`;
  if (minutes < 1_440) return `As of ${Math.floor(minutes / 60)}h ago`;
  return `As of ${Math.floor(minutes / 1_440)}d ago`;
}

function validTime(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && Math.abs(value) <= 8.64e15;
}

export function windowReading(window: PanelQuotaWindow, stale: boolean, now: number) {
  const value = window.percentRemaining;
  const percent = value !== undefined && Number.isFinite(value) && value >= 0 && value <= 100 ? value : undefined;
  const reset = validTime(window.resetsAtMs) ? window.resetsAtMs : undefined;
  const pace = !stale && percent !== undefined && reset !== undefined && reset > now
    ? window.pace ?? "unknown" : "unknown";
  const duration = window.windowSeconds;
  // The marker and the fill share a scale: time left versus allowance left.
  const clockPercent = pace !== "unknown" && reset !== undefined && duration !== undefined
    && Number.isFinite(duration) && duration > 0
    ? Math.min(100, (reset - now) / 1_000 / duration * 100)
    : undefined;

  return {
    percent,
    pace,
    clockPercent,
    resetLabel: reset === undefined ? "Reset time unavailable"
      : `${reset <= now ? "Reset was due" : "Resets"} ${localDetail.format(reset)}`,
    resetTime: reset === undefined ? undefined : localTime.format(reset).replace(",", ""),
    resetDateTime: reset === undefined ? undefined : new Date(reset).toISOString(),
  };
}
