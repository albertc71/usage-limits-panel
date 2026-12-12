# Usage limits

Usage limits is a compact, read-only panel for Infinitary. Each row shows the allowance window, a meter, the percentage left and the next known reset. The panel uses Infinitary's existing readings, not a separate connection to each provider.

## Install

1. Give Infinitary the Git address of this repository and ask it to add the panel. Alternatively, extract the project into a folder named `usage-limits-panel` and ask Infinitary to install that folder. `manifest.json` and `panel.tsx` must be directly inside it.
2. Review the permission to read subscription limits (`quota.snapshot`) and choose **Add it** if you agree.
3. Look for **Usage limits** on the right rail. If there are no account rows yet, the panel stays hidden until Infinitary supplies one.

Use Infinitary with support for installed panels, `quota.snapshot`, `QuotaMicroMeter` and `useRestLabel`. The panel targets the interfaces in Infinitary 0.8.18. No npm install, build, API key or additional service is required.

## Read a row

- The percentage is **remaining**, not spent. A dash means the reading is unknown. Zero is a real reading.
- The small marker compares time remaining with allowance remaining when Infinitary supplies the necessary timing and pace information. Stale readings are dimmed and show their age when available.
- The date and 24-hour time use the viewing computer's time zone. Hover over a reset or move focus to it with **Tab** for the weekday, year and time zone. **Escape** dismisses the hint.
- The hint says when a reset was already due. The panel does not assume a new allowance until the next reading. **Reset unknown** means there is no usable timestamp. The panel never guesses a date from a relative description.

## Providers and limitations

The panel displays every account row in `quota.snapshot`, including rows without allowance windows. It does not filter providers by name. Infinitary can supply Codex (ChatGPT), Grok, Claude, Kimi Code, Copilot, OpenCode Go, Antigravity, Amazon Bedrock and budget rows for custom or pay-per-use connections. Antigravity appears first; other rows retain the order supplied by the app. Providers without a dedicated mark use a letter tile. Hover over a mark for its name.

Whether a provider appears and which windows it exposes depend on Infinitary and the account. Some accounts supply only a status or billing message. A budget row is not a complete billing report. The panel cannot discover additional accounts, restore a missing reset, refresh a provider directly or infer unlimited usage. It subscribes to the local snapshot and stores no readings.

## Test

Run `node --test tests/limits.test.mjs` from the repository root with Node.js 22.18 or later and full ICU data. The tests import the panel's TypeScript helpers directly, use synthetic inputs only and need neither Infinitary nor signed-in accounts. They cover local calendar boundaries, both daylight-saving transitions, stale and missing data, provider ordering, custom providers and no-window states.

The provider marks in `logos.tsx` are from Lobe Icons. See [third-party notices](THIRD_PARTY_NOTICES.md). The marks belong to their respective owners.
