import assert from 'node:assert/strict';
import { test } from 'node:test';

// Each module instance creates the same Intl formatters as a newly opened panel.
async function openIn(zone) {
  const previous = process.env.TZ;
  try {
    process.env.TZ = zone;
    return await import(`../limits.ts?zone=${encodeURIComponent(zone)}`);
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
}

const london = await openIn('Europe/London');
const pacific = await openIn('America/Los_Angeles');
const now = Date.parse('2031-07-05T17:00Z');
const sample = { id: 'sample', label: 'Example week', pace: 'on_pace', percentRemaining: 47, windowSeconds: 604800 };
const account = (provider, label, extra = {}) => ({ provider, label, status: 'ok', stale: false, windows: [sample], ...extra });
const read = (iso, zone = london) => zone.windowReading({ ...sample, resetsAtMs: Date.parse(iso), resetText: 'wrong day' }, false, now);

test('compact local date, weekday in detail only, even today or a week ahead', () => {
  const today = read('2031-07-05T18:12Z');
  assert.equal(today.resetTime, '5 Jul 19:12');
  assert.match(today.resetLabel, /^Resets Saturday, 5 Jul 2031, 19:12/);
  const next = read('2031-07-12T18:12Z');
  assert.equal(next.resetTime, '12 Jul 19:12');
  assert.match(next.resetLabel, /^Resets Saturday, 12 Jul 2031, 19:12/);
  assert.equal(next.resetDateTime, '2031-07-12T18:12:00.000Z');
});

test('the viewer determines both the date and weekday, including midnight', () => {
  const instant = '2031-07-05T23:00Z';
  assert.equal(read(instant).resetTime, '6 Jul 00:00');
  assert.match(read(instant).resetLabel, /Sunday/);
  assert.equal(read(instant, pacific).resetTime, '5 Jul 16:00');
  assert.match(read(instant, pacific).resetLabel, /Saturday/);
  assert.equal(read('2032-01-01T00:00Z').resetTime, '1 Jan 00:00');
});

test('spring skips an hour and the autumn detail distinguishes identical times', () => {
  assert.equal(read('2031-03-30T00:59Z').resetTime, '30 Mar 00:59');
  assert.equal(read('2031-03-30T01:00Z').resetTime, '30 Mar 02:00');
  const first = read('2031-10-26T00:12Z');
  const second = read('2031-10-26T01:12Z');
  assert.equal(first.resetTime, '26 Oct 01:12');
  assert.equal(first.resetTime, second.resetTime);
  assert.match(first.resetLabel, /Sunday/);
  assert.notEqual(first.resetLabel, second.resetLabel);
});

test('missing timestamps never borrow the home clock or imply a weekday', () => {
  for (const resetsAtMs of [undefined, null, NaN, Infinity, 9e15]) {
    const row = london.windowReading({ ...sample, resetsAtMs, resetText: 'resets Fri' }, false, now);
    assert.equal(row.resetTime, undefined);
    assert.equal(row.resetDateTime, undefined);
    assert.equal(row.resetLabel, 'Reset time unavailable');
    assert.equal(row.pace, 'unknown');
    assert.equal(row.clockPercent, undefined);
  }
});

test('zero is known; unread, invalid, stale and overdue readings do not imply pace', () => {
  const future = { ...sample, resetsAtMs: now + 302400000 };
  const empty = london.windowReading({ ...future, percentRemaining: 0 }, false, now);
  assert.equal(empty.percent, 0);
  assert.equal(empty.clockPercent, 50);
  for (const percentRemaining of [undefined, null, NaN, -1, 101]) {
    const row = london.windowReading({ ...future, percentRemaining }, false, now);
    assert.equal(row.percent, undefined);
    assert.equal(row.pace, 'unknown');
    assert.equal(row.clockPercent, undefined);
  }
  const stale = london.windowReading(future, true, now);
  assert.equal(stale.percent, sample.percentRemaining);
  assert.equal(stale.pace, 'unknown');
  assert.equal(stale.clockPercent, undefined);
  assert.match(london.readingAge(now - 7200000, now), /2h ago/);
  assert.match(london.readingAge(undefined, now), /age unavailable/);
  const past = read('2031-07-04T06:17Z');
  assert.equal(past.resetTime, '4 Jul 07:17');
  assert.match(past.resetLabel, /^Reset was due Friday/);
  assert.equal(past.clockPercent, undefined);
});

test('all supplied accounts survive ordering, including pushed and arbitrary budget rows', () => {
  const rows = [
    account('codex', 'Codex'), account('grok', 'Grok'), account('claude', 'Claude'),
    account('kimi', 'Kimi Code'), account('copilot', 'Copilot'), account('opencode-go', 'OpenCode Go'),
    account('antigravity', 'Antigravity'), account('amazon-bedrock', 'Amazon Bedrock', { windows: [] }),
    account('custom-example', 'Example budget'), account('constructor', 'Future provider'),
  ];
  const list = london.antigravityFirst(rows);
  assert.deepEqual(list, [rows[6], ...rows.slice(0, 6), ...rows.slice(7)]);
  for (const row of list) assert.equal(london.providerName(row), row.label);
  assert.equal(london.providerLogo(rows[6]), 'antigravity');
  assert.equal(london.providerLogo(rows[8]), undefined);
  assert.equal(london.providerName(account('internal-example', '')), 'Unknown provider');
});

test('repeated accounts retain their labels without showing internal ids', () => {
  const accounts = ['Studio', 'Testing'].map(accountLabel => account('example', 'Demo', { accountLabel }));
  assert.equal(london.sharedAccountLabel(accounts[1], accounts), 'Testing');
  assert.equal(london.providerTitle(accounts[0]), 'Demo · Studio');
  assert.equal(london.sharedAccountLabel(accounts[0], accounts.slice(0, 1)), undefined);
});

test('no-window details are verbatim and only proven sign-out suggests signing in', () => {
  for (const status of ['ok', 'auth_required', 'rate_limited', 'unavailable', 'not_measured', 'error', 'skipped']) {
    const row = account('sample', 'Sample', { status, windows: [] });
    const detail = 'Example message from the reader.';
    assert.equal(london.noWindowText({ ...row, detail }), detail);
    assert.equal(/sign in again/i.test(london.noWindowText(row)), status === 'auth_required');
  }
});
