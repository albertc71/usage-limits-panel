import type { PanelProps, PanelQuotaSnapshot, PanelQuotaWindow } from "@infinitary/contracts";
import { QuotaMicroMeter, useRestLabel } from "@infinitary/ui";
import { useEffect, useState } from "react";
import {
  CLOCK_INTERVAL_MS, antigravityFirst, noWindowText, providerLogo, providerName, providerTitle, readingAge, sharedAccountLabel,
  windowReading,
} from "./limits";
import { ProviderLogo } from "./logos";
import styles from "./limits.css";

function LimitRow({ item, title, stale, now }: {
  item: PanelQuotaWindow; title: string; stale: boolean; now: number;
}) {
  const reading = windowReading(item, stale, now);
  const resetHint = useRestLabel(reading.resetLabel, { fact: true });
  const left = reading.percent === undefined ? "unknown" : `${Math.round(reading.percent)}%`;
  return (
    <li className="limit-line" aria-label={`Window: ${item.label}. Left: ${left}.`}>
      <QuotaMicroMeter label={item.label} percentRemaining={reading.percent}
        pace={reading.pace} clockPercent={reading.clockPercent} stale={stale}
        style={{ gridTemplateColumns: "var(--limit-columns)" }} />
      {reading.resetTime ? (
        <time {...resetHint} className="limit-time" dateTime={reading.resetDateTime} tabIndex={0}
          aria-label={`${title} · ${item.label} · ${reading.resetLabel}`}>{reading.resetTime}</time>
      ) : (
        <span className="limit-time" role="img" aria-label={reading.resetLabel}>Reset unknown</span>
      )}
    </li>
  );
}

export default function Panel({ reads, rail }: PanelProps) {
  const [snapshot, setSnapshot] = useState<PanelQuotaSnapshot>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => reads.subscribe("quota.snapshot", (value) => {
    setNow(Date.now());
    setSnapshot(value);
  }), [reads]);

  const providers = antigravityFirst(snapshot?.providers ?? []);
  const count = providers.length;
  const show = rail?.show;
  const summarize = rail?.summarize;
  const needsClock = providers.some((provider) => provider.stale || provider.windows.some((window) => window.resetsAtMs !== undefined));

  useEffect(() => {
    show?.(count > 0, snapshot ? "No connected subscriptions" : "No allowance reading yet");
  }, [show, count, snapshot]);

  useEffect(() => {
    summarize?.(count ? [{ text: `${count} ${count === 1 ? "subscription" : "subscriptions"}` }] : null);
    return () => summarize?.(null);
  }, [summarize, count]);

  useEffect(() => {
    if (!needsClock) return;
    const timer = setInterval(() => setNow(Date.now()), CLOCK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [needsClock]);

  if (!count) return null;

  return (
    <div className="usage-limits">
      <style>{styles}</style>
      {providers.map((provider, index) => {
        const title = providerTitle(provider);
        const account = sharedAccountLabel(provider, providers);
        return (
          <section key={`${title}:${index}`} aria-label={title}>
            <div className="limit-provider" title={title}>
              <ProviderLogo logo={providerLogo(provider)} name={providerName(provider)} label={title} />
              {account && <span className="limit-account" aria-hidden="true">{account}</span>}
            </div>
            {provider.stale && <p className="limit-age">{readingAge(provider.measuredAt, now)}</p>}
            {provider.windows.length === 0 ? (
              <p className="limit-status">{noWindowText(provider)}</p>
            ) : (
              <ul aria-label="Allowance windows">
                {provider.windows.map(item => (
                  <LimitRow key={item.id} item={item} title={title} stale={provider.stale} now={now} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
