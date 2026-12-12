# Usage limits

A compact, read-only panel for the side rail of Infinitary. Each row is one allowance window: its label, a meter, the percentage left and the next reset. The panel shows Infinitary's own readings. It does not connect to any provider itself and stores no readings.

<p align="center">
  <img src="docs/usage-limits-panel.webp" alt="Usage limits on the side rail: four accounts, Antigravity, Claude, Codex and Grok, each with session or weekly meters, the percentage left and the next reset. The meters fill to their current readings." width="380">
</p>

## Add it to Infinitary

Ask Infinitary to add the panel from this repository's git address, for example:

> Add the panel from https://github.com/albertc71/usage-limits-panel

Infinitary fetches the files and asks you to approve the permission the panel uses, which reads subscription limits (`quota.snapshot`). Alternatively, extract the project into a folder named `usage-limits-panel` and ask Infinitary to install that folder. `manifest.json` and `panel.tsx` must be directly inside it.

The panel targets the interfaces in Infinitary 0.8.18: installed panels, `quota.snapshot`, `QuotaMicroMeter` and `useRestLabel`. No npm install, build, API key or extra service is required.

## What it does

- **Meters and percentages.** The percentage is the share of the allowance **remaining**, rounded. A dash means the window was not read. Zero is a real reading. A bar is orange when the window is ahead of its reset clock, cyan when it is on pace or behind, grey when the pace is unknown, and red at 10% or less. The number turns orange below 50% and red below 20%.
- **Pace marker.** A thin tick on the bar shows how much of the window is still to run. When the fill stops short of the tick, the allowance is being used faster than the clock runs. The tick appears only when Infinitary supplies the window length and pace.
- **Reset times.** Each reset shows the day, month and 24-hour time in the viewing computer's time zone. Hover over it, or move focus to it with **Tab**, for the weekday, year and time zone. The hint says **Reset was due** when the reset has already passed; the panel keeps the last reading until a newer one arrives. **Reset unknown** means there is no usable timestamp.
- **Stale readings.** A carried-forward reading dims its bar and number and shows its age, such as **As of 47m ago**. Stale readings show no pace marker or pace colour.
- **Accounts.** The panel lists every account in `quota.snapshot`. Antigravity comes first; other accounts keep the order Infinitary supplies. A mark stands for Claude, Codex, Grok and Antigravity, and other providers get a letter tile. Hover over a mark for the provider's name. When two accounts would share one mark, the account name appears beside it.
- **Accounts without windows.** An account with no allowance windows shows the reason Infinitary gives: a sign-in is needed, the reading was rate limited, no windows are measured, or a budget's own detail, written verbatim.
- **Narrow rails.** On a narrow rail the bar moves beneath its percentage, and at the narrowest width the gaps tighten.

<p align="center">
  <img src="docs/usage-limits-reset.webp" alt="Usage limits with a reset time hovered: a label gives the weekday, year and time zone of the reset. Then Tab moves focus to the first reset, which shows its label and a focus ring, and Escape hides the label." width="280">
  <img src="docs/usage-limits-stale.webp" alt="Usage limits where one account's reading goes stale: its bars and numbers dim and a line reads As of 47m ago, while the other account keeps its live colours." width="280">
</p>

<p align="center">
  <img src="docs/usage-limits-accounts.webp" alt="Usage limits as accounts arrive: a Claude account first, then a second Claude account with its name beside the mark, a Kimi Code row with a letter tile, and Antigravity moved to the top of the list." width="280">
  <img src="docs/usage-limits-states.webp" alt="Usage limits showing accounts without windows: Sign in again to see limits, The limits reading was rate limited, a budget row with its own detail, and a window with Reset unknown." width="280">
</p>

<p align="center">
  <img src="docs/usage-limits-narrow.webp" alt="Usage limits as the rail narrows and widens again: at full width each meter sits beside its percentage; on the narrower rail the bar drops beneath the percentage." width="280">
</p>

## Keys

**Tab** moves to a reset time and shows its hint. **Escape** hides the hint.

## Providers and limitations

The panel displays every account row in `quota.snapshot`, including rows without allowance windows. It does not filter providers by name. Infinitary can supply Codex (ChatGPT), Grok, Claude, Kimi Code, Copilot, OpenCode Go, Antigravity, Amazon Bedrock and budget rows for custom or pay-per-use connections.

Whether a provider appears and which windows it exposes depend on Infinitary and the account. Some accounts supply only a status or billing message. A budget row is not a complete billing report. The panel cannot discover more accounts, restore a missing reset, refresh a provider directly or infer unlimited usage.

## Files

- `panel.tsx` is the entry point: it subscribes to `quota.snapshot`, shows the rows and hides the panel when there are no accounts.
- `limits.ts` holds the helpers for reset times, pace, stale readings, ordering and account labels.
- `limits.css` draws the layout, including the narrow-rail rules.
- `logos.tsx` draws the provider marks and letter tiles.
- `manifest.json` names the panel and the `quota.snapshot` read.
- `tests/limits.test.mjs` tests the helpers.

## Test

Run `node --test tests/limits.test.mjs` from the repository root with Node.js 22.18 or later and full ICU data. The tests import the panel's TypeScript helpers directly, use synthetic inputs only and need neither Infinitary nor signed-in accounts. They cover local calendar boundaries, both daylight-saving transitions, stale and missing data, provider ordering, custom providers and no-window states.

## Third-party notices

The provider marks in `logos.tsx` are adapted from Lobe Icons by LobeHub under the MIT licence. See [third-party notices](THIRD_PARTY_NOTICES.md). The marks belong to their respective owners.
