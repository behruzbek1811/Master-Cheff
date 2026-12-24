# Trading Academy

A gamified trading education simulator. **All trading is simulated. All price data is synthetic**, generated in the browser. There are no live prices, deposits or brokerage connections.

## Run it
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # trading engine, rules, content and translation tests
npm run build      # static site in ./out
npm start          # serves ./out
```
Needs Node 20 or newer. `./out` can be uploaded to any static host.

## Demo mode (default)
No setup. The app opens with a sample "Demo Trader" account. In **Profile** you can start a fresh account, reload the demo, unlock all lessons (preview mode), and export or import a backup. Progress lives in the browser's localStorage.

## Optional: Supabase sync (needs configuration, not yet tested against a real project)
1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` and fill in the project URL and anon key. Never use the service-role key here.
3. In Supabase Auth, add your site URL to the allowed redirect URLs.
4. Rebuild. Sign in from **Profile** with an email link, then use "Load cloud save" on a new device.

Sync is one whole document per user and the last write wins. The demo account is never uploaded.

## Structure
| Path | Contents |
|---|---|
| `app/`, `components/` | Pages and reusable UI (chart, exercises, simulator) |
| `lib/engine.ts`, `lib/trading.ts` | Sizing, fills, challenge rules |
| `lib/market.ts` | Synthetic candles and timeframe aggregation |
| `lib/scenarios.ts` | Chart exercises and grading |
| `lib/content/` | Lessons, quizzes and scenarios in English and Uzbek |
| `lib/game.ts` | XP, levels, missions, achievements, unlocking |

## Adding Russian
Create `lib/i18n/ru.ts` (UI strings keyed by the English text), `lib/content/ru.ts`, add a `ru` list to `lib/content/psych.ts`, then register `ru` in `lib/i18n/index.ts` and `lib/content/index.ts`.

## How XP works
Each lesson, chart exercise, scenario and mission pays once. A trade earns XP only for process (stop, risk of 2% or less, planned R:R of 1.5 or more, written reason, held at least one candle), at most 3 a day. Profit earns nothing.

## Known limits
- Fills have no spread, commission, slippage or swap. If a candle touches both stop and target, the stop fills.
- Only USD-quoted instruments, so no currency conversion. Stocks and indices are fictional.
- The leaderboard is sample data. A real one needs server-side XP checks, because browser data can be edited.
- Each market has its own replay position; open trades update only when that market is replayed.
- Uzbek text should be proofread by a native speaker before publishing.
