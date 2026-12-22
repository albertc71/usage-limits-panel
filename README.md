# Usage limits

A small panel for Infinitary's side rail that shows how much of each subscription you have left. Every row is one allowance window, with its label, a meter, the percentage left and the time it next resets.

The panel is read-only. It shows the readings Infinitary already has, never connects to a provider itself and doesn't store any readings.

<p align="center">
  <img src="docs/usage-limits-panel.webp" alt="Usage limits on the side rail: four accounts, Antigravity, Claude, Codex and Grok, each with session or weekly meters, the percentage left and the next reset. The meters fill to their current readings." width="380">
</p>

## Add it to Infinitary

Ask Infinitary to add the panel from this repository's git address, for example:

> Add the panel from https://github.com/albertc71/usage-limits-panel

Infinitary fetches the files, then asks you to approve the one permission the panel uses, `quota.snapshot`, which lets it read your subscription limits.

You can also install it from a folder. Extract the project into a folder named `usage-limits-panel`, check that `manifest.json` and `panel.tsx` are directly inside it, and ask Infinitary to install that folder.

The panel was written for Infinitary 0.8.18 and uses its installed panels, `quota.snapshot`, `QuotaMicroMeter` and `useRestLabel`. There is nothing to build or `npm install`, and you don't need an API key or any extra service.

## What it does

### Meters and pace

The percentage is how much of the allowance is left, rounded to a whole number. If you see a dash, that window couldn't be read. A zero is a real reading.

The bar is orange when you're using the allowance faster than the clock is running, and cyan when you're on pace or behind it. It goes grey if the pace is unknown and red once 10% or less is left. The number has its own colours: orange below 50% and red below 20%.

The thin tick on the bar marks how much of the window is still to run. If the fill stops short of the tick, you're going through the allowance too quickly to last until the reset. The tick only appears when Infinitary supplies the window's length and pace.

### Reset times

Resets are shown as a day, month and 24-hour time, in the time zone of the computer you're looking at. Hover over one, or move to it with **Tab**, to see the weekday, year and time zone as well.

If a reset time has already passed, the hint says "Reset was due" and the panel keeps the last reading until a newer one arrives. "Reset unknown" means there was no usable timestamp.

### Stale readings

When Infinitary carries an old reading forward, its bar and number are dimmed and the panel shows its age, such as "As of 47m ago". Stale readings have no tick or pace colour.

<p align="center">
  <img src="docs/usage-limits-reset.webp" alt="Usage limits with a reset time hovered: a label gives the weekday, year and time zone of the reset. Then Tab moves focus to the first reset, which shows its label and a focus ring, and Escape hides the label." width="280">
  <img src="docs/usage-limits-stale.webp" alt="Usage limits where one account's reading goes stale: its bars and numbers dim and a line reads As of 47m ago, while the other account keeps its live colours." width="280">
</p>

### Accounts

Every account in `quota.snapshot` is listed. Antigravity goes first and the rest stay in the order Infinitary supplies them.

Claude, Codex, Grok and Antigravity have their own marks, and other providers get a letter tile. Hover over a mark to see the provider's name. If two accounts would end up with the same mark, the account name is written beside it.

An account with no allowance windows shows the reason Infinitary gives instead. It may need you to sign in again, the reading may have been rate limited, or there may be no windows measured for it. Budgets can come with their own detail, which is shown word for word.

<p align="center">
  <img src="docs/usage-limits-accounts.webp" alt="Usage limits as accounts arrive: a Claude account first, then a second Claude account with its name beside the mark, a Kimi Code row with a letter tile, and Antigravity moved to the top of the list." width="280">
  <img src="docs/usage-limits-states.webp" alt="Usage limits showing accounts without windows: Sign in again to see limits, The limits reading was rate limited, a budget row with its own detail, and a window with Reset unknown." width="280">
</p>

### Narrow rails

When the rail is narrow, the bar moves underneath its percentage. At the narrowest width the gaps get tighter too.

<p align="center">
  <img src="docs/usage-limits-narrow.webp" alt="Usage limits as the rail narrows and widens again: at full width each meter sits beside its percentage; on the narrower rail the bar drops beneath the percentage." width="280">
</p>

## Keys

**Tab** moves to a reset time and shows its hint. **Escape** hides the hint.

## Providers and limitations

The panel doesn't filter providers by name, so it shows every account Infinitary passes to it, with or without allowance windows. Infinitary can supply Codex (ChatGPT), Grok, Claude, Kimi Code, Copilot, OpenCode Go, Antigravity, Amazon Bedrock and budget rows for custom or pay-per-use connections.

Which of these you see, and which windows they have, depends on Infinitary and on the account. Some accounts only supply a status or billing message, and a budget row isn't a complete billing report.

The panel can only show what it's given. It can't find more accounts, fill in a missing reset time or refresh a provider directly, and it won't guess that an account has unlimited usage.

## Files

- `panel.tsx` is the entry point. It subscribes to `quota.snapshot`, shows the rows and hides the panel when there are no accounts.
- `limits.ts` has the helpers for reset times, pace, stale readings, ordering and account labels.
- `limits.css` is the layout, including the narrow-rail rules.
- `logos.tsx` draws the provider marks and letter tiles.
- `manifest.json` names the panel and declares that it reads `quota.snapshot`.
- `tests/limits.test.mjs` tests the helpers.

## Test

You need Node.js 22.18 or later with full ICU data. From the repository root, run:

```sh
node --test tests/limits.test.mjs
```

The tests import the TypeScript helpers directly and only use synthetic inputs, so you don't need Infinitary or any signed-in accounts to run them. They cover local calendar boundaries, both daylight-saving changes, stale and missing data, provider ordering, custom providers and accounts with no windows.

## Third-party notices

The provider marks in `logos.tsx` are adapted from Lobe Icons by LobeHub under the MIT licence. See [third-party notices](THIRD_PARTY_NOTICES.md). The marks belong to their respective owners.
