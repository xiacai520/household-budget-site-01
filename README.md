# Hearth & Ledger — a household budget site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xiacai520/household-budget-site-01/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xiacai520/household-budget-site-01/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

A working household budget site for one family — the Riveras (Mara & Luis,
Sofia, 11, and Mateo, 8) — that runs entirely in the browser from static
files. Open `app/index.html` from any static server and it works with no
network requests at all; every figure is stored in `localStorage`, so the
household's data never leaves the device.

## What it does

- **Dashboard** — monthly income, expenses, savings and savings rate, budget
  remaining, a hand-rolled SVG donut of spending by category, recent
  transactions, bills due and savings-goal progress, all with real figures.
- **Transactions** — full list with add / edit / delete, category filter,
  text search, and month-by-month navigation (September–November 2026 seeded).
- **Budgets** — a monthly limit per category with progress bars and
  over / almost-there / on-track status; every budget is editable in place.
- **Bills** — the household's ten recurring bills with due days, autopay
  flags and a paid tick-box that updates the month's totals.
- **Goals** — four savings goals (emergency fund, road trip, new roof,
  college fund) with progress and an add-savings form on each.
- **Reports** — income vs expenses over six months as a hand-rolled SVG bar
  chart, a category breakdown table, and plain-language insights about what
  the numbers mean for next month.

Every page is reached from the top navigation, every control does what it
says, and editing a transaction, a budget, a bill or a goal updates the
dashboard, charts and totals immediately.

## How it is built

Plain static files under `app/`, no build step, no framework, no CDN and no
external fonts or images — the charts are hand-drawn SVG.

| File | One job |
| --- | --- |
| `app/index.html` | Page shell, header navigation, footer |
| `app/style.css` | The whole look, including the phone layout |
| `app/data.js` | Seed figures: categories, budgets, bills, goals, transactions |
| `app/state.js` | Ledger store (localStorage) and every calculation |
| `app/charts.js` | Hand-rolled SVG donut and bar chart |
| `app/views.js` | One render function per page |
| `app/main.js` | Router and all controls |
| `main.ts` | Hand-in program: copies `app/` + `screenshots/` and writes `dossier.json` |
| `vendor/makefun-frontend.ts` | The kit's dossier library, unchanged |

## Run it locally

```sh
python3 -m http.server 8080 --directory app
# open http://localhost:8080/
```

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This entry was built for the
[best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457)
competition on make.fun.
