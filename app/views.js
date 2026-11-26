// views.js — one render function per page of the household budget site.
// Each function takes the state and returns HTML; main.js mounts it and wires
// the controls. Nothing here fetches anything: every figure comes from state.js.

import {
  money, moneyShort, pct, monthLabel, monthTransactions, monthSummary,
  spendingByCategory, billsForMonth, billsTotals, goalsTotals,
  historySeries, monthInsights, categoryById, CATEGORIES,
} from './state.js';
import { spendingDonut, incomeExpenseBars, progressBar } from './charts.js';

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function monthNav(state) {
  return `<div class="month-nav" role="group" aria-label="Choose month">
    <button type="button" class="btn ghost" data-action="prev-month" aria-label="Previous month">‹ Prev</button>
    <strong class="month-name" id="current-month">${monthLabel(state.month)}</strong>
    <button type="button" class="btn ghost" data-action="next-month" aria-label="Next month">Next ›</button>
  </div>`;
}

function statCard(label, value, sub, tone) {
  return `<article class="stat ${tone || ''}">
    <p class="stat-label">${label}</p>
    <p class="stat-value">${value}</p>
    <p class="stat-sub">${sub}</p></article>`;
}

// ---------------- Dashboard ----------------

export function renderDashboard(state) {
  const s = monthSummary(state, state.month);
  const byCat = spendingByCategory(state, state.month);
  const spentSlices = byCat.filter((c) => c.spent > 0);
  const bills = billsTotals(state, state.month);
  const goals = goalsTotals(state);
  const recent = monthTransactions(state, state.month).slice(0, 6);
  const insights = monthInsights(state, state.month);
  const topTip = insights[0];

  return `
  <section class="page-head">
    <div>
      <h1>November at a glance</h1>
      <p class="lede">Income, spending and savings for ${monthLabel(state.month)} — the whole household on one page.</p>
    </div>
    ${monthNav(state)}
  </section>

  <section class="stats" aria-label="Monthly summary">
    ${statCard('Income', money(s.income), `Planned ${money(state.incomePlan)} · two paychecks in`)}
    ${statCard('Expenses', money(s.expenses), `${money(s.budget - s.expenses)} left of ${money(s.budget)} planned`, s.expenses > s.budget ? 'bad' : '')}
    ${statCard('Saved', money(s.saved), `Savings rate ${pct(s.rate)} · target 20%`, s.rate >= 0.2 ? 'good' : 'warn')}
    ${statCard('Budget left', money(Math.max(s.remaining, 0)), s.remaining < 0 ? `${money(Math.abs(s.remaining))} over plan — see Budgets` : `${bills.paidCount} of ${bills.count} bills paid`, s.remaining < 0 ? 'bad' : 'good')}
  </section>

  <div class="grid-2">
    <section class="card" aria-labelledby="spending-title">
      <div class="card-head"><h2 id="spending-title">Where the money went</h2>
      <a class="link" href="#/budgets">All budgets ›</a></div>
      <div class="donut-wrap">
        ${spendingDonut(spentSlices, s.expenses)}
        <ul class="legend">
          ${spentSlices.slice(0, 6).map((c) => `<li><span class="dot" style="background:${c.color}"></span>${c.label}<b>${money(c.spent)}</b><span class="muted">${pct(c.spent / Math.max(s.expenses, 1))}</span></li>`).join('')}
        </ul>
      </div>
      <p class="hint">${escapeHtml(topTip.title)} — ${escapeHtml(topTip.text)}</p>
    </section>

    <section class="card" aria-labelledby="recent-title">
      <div class="card-head"><h2 id="recent-title">Recent transactions</h2>
      <a class="link" href="#/transactions">All transactions ›</a></div>
      <table class="tx-table">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>
        ${recent.map((t) => `<tr>
          <td>${t.date.slice(5)}</td>
          <td>${escapeHtml(t.description)}</td>
          <td><span class="chip" style="--chip:${categoryById(t.category).color}">${categoryById(t.category).label}</span></td>
          <td class="num ${t.amount < 0 ? 'neg' : 'pos'}">${money(t.amount)}</td></tr>`).join('')}
        </tbody>
      </table>
    </section>
  </div>

  <div class="grid-2">
    <section class="card" aria-labelledby="bills-title">
      <div class="card-head"><h2 id="bills-title">Bills due in ${monthLabel(state.month)}</h2>
      <a class="link" href="#/bills">Manage bills ›</a></div>
      <p class="big-line"><strong>${money(bills.remaining)}</strong> still to pay of <strong>${money(bills.total)}</strong> across ${bills.count} bills.</p>
      ${bills.nextDue ? `<p>Next up: <strong>${escapeHtml(bills.nextDue.name)}</strong> — ${money(bills.nextDue.amount)} on the ${bills.nextDue.day}th.</p>` : '<p>Every bill this month is paid. Nice work.</p>'}
      ${progressBar(bills.paidTotal, bills.total, 'good')}
      <p class="hint">${bills.paidCount} of ${bills.count} bills marked paid.</p>
    </section>

    <section class="card" aria-labelledby="goals-title">
      <div class="card-head"><h2 id="goals-title">Savings goals</h2>
      <a class="link" href="#/goals">All goals ›</a></div>
      <p class="big-line"><strong>${money(goals.saved)}</strong> saved toward <strong>${money(goals.target)}</strong> in goals.</p>
      ${state.goals.slice(0, 3).map((g) => `<div class="goal-row">
        <div class="goal-meta"><strong>${escapeHtml(g.name)}</strong><span>${money(g.saved)} of ${money(g.target)} · ${pct(g.saved / g.target)}</span></div>
        ${progressBar(g.saved, g.target, 'good')}</div>`).join('')}
    </section>
  </div>

  <section class="card tip" aria-labelledby="tip-title">
    <h2 id="tip-title">This month's takeaway</h2>
    <p>${escapeHtml(insights[insights.length - 1].text)} ${escapeHtml(insights[1].text)}</p>
    <p><a class="link" href="#/reports">See the six-month trend and full breakdown ›</a></p>
  </section>`;
}

// ---------------- Transactions ----------------

export function renderTransactions(state, filter) {
  const f = filter || { q: '', category: 'all' };
  let txs = monthTransactions(state, state.month);
  if (f.category !== 'all') txs = txs.filter((t) => t.category === f.category);
  if (f.q.trim()) {
    const q = f.q.trim().toLowerCase();
    txs = txs.filter((t) => `${t.description} ${t.note || ''} ${categoryById(t.category).label}`.toLowerCase().includes(q));
  }
  const income = txs.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spent = txs.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  const editing = state.editingId
    ? state.transactions.find((t) => t.id === state.editingId)
    : null;

  return `
  <section class="page-head">
    <div>
      <h1>Transactions</h1>
      <p class="lede">Every dollar in and out. Add, fix or remove anything — the dashboard, budgets and charts update at once.</p>
    </div>
    ${monthNav(state)}
  </section>

  <section class="card form-card" aria-labelledby="add-title">
    <h2 id="add-title">${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    <form id="tx-form" data-editing="${editing ? editing.id : ''}">
      <label>Date <input type="date" name="date" required value="${editing ? editing.date : `${state.month}-26`}"></label>
      <label>Description <input type="text" name="description" required maxlength="80" placeholder="e.g. GreenMart weekly shop" value="${editing ? escapeHtml(editing.description) : ''}"></label>
      <label>Category
        <select name="category">
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select></label>
      <label>Amount ($) <input type="number" name="amount" required step="0.01" min="0.01" placeholder="0.00" value="${editing ? Math.abs(editing.amount).toFixed(2) : ''}"></label>
      <label>Type
        <select name="kind">
          <option value="expense" ${editing && editing.amount < 0 ? 'selected' : ''}>Spending</option>
          <option value="income" ${editing && editing.amount > 0 ? 'selected' : ''}>Income</option>
        </select></label>
      <label class="wide">Note <input type="text" name="note" maxlength="80" placeholder="Optional" value="${editing ? escapeHtml(editing.note || '') : ''}"></label>
      <div class="form-actions">
        <button class="btn primary" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
        ${editing ? '<button class="btn ghost" type="button" data-action="cancel-edit">Cancel</button>' : ''}
      </div>
    </form>
    <p class="hint" id="tx-form-msg" role="status"></p>
  </section>

  <section class="card" aria-labelledby="list-title">
    <div class="card-head"><h2 id="list-title">${txs.length} transaction${txs.length === 1 ? '' : 's'} in ${monthLabel(state.month)}</h2>
    <p class="totals-line"><span class="pos">+${money(income)}</span> in · <span class="neg">−${money(spent)}</span> out</p></div>
    <form id="tx-filter" class="filter-row" role="search">
      <label class="wide">Search <input type="search" name="q" placeholder="Search descriptions, notes, categories…" value="${escapeHtml(f.q)}"></label>
      <label>Category
        <select name="category">
          <option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${f.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select></label>
      <button class="btn" type="submit">Filter</button>
      <button class="btn ghost" type="button" data-action="clear-filter">Clear</button>
    </form>
    ${txs.length ? `<table class="tx-table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th>Note</th><th class="num">Amount</th><th><span class="visually-hidden">Actions</span></th></tr></thead>
      <tbody>
      ${txs.map((t) => `<tr>
        <td>${t.date}</td>
        <td>${escapeHtml(t.description)}</td>
        <td><span class="chip" style="--chip:${categoryById(t.category).color}">${categoryById(t.category).label}</span></td>
        <td class="muted">${escapeHtml(t.note || '—')}</td>
        <td class="num ${t.amount < 0 ? 'neg' : 'pos'}">${money(t.amount)}</td>
        <td class="row-actions">
          <button type="button" class="btn small" data-action="edit-tx" data-id="${t.id}">Edit</button>
          <button type="button" class="btn small danger" data-action="delete-tx" data-id="${t.id}">Delete</button>
        </td></tr>`).join('')}
      </tbody></table>` : '<p class="empty">Nothing matches. Try a different search, or add the first transaction for this view.</p>'}
  </section>`;
}

// ---------------- Budgets ----------------

export function renderBudgets(state) {
  const byCat = spendingByCategory(state, state.month);
  const total = byCat.reduce((s, c) => s + c.budget, 0);
  const spent = byCat.reduce((s, c) => s + c.spent, 0);
  return `
  <section class="page-head">
    <div>
      <h1>Category budgets</h1>
      <p class="lede">A monthly limit for every part of household life. Change any budget and the dashboard updates with it.</p>
    </div>
    ${monthNav(state)}
  </section>

  <section class="stats" aria-label="Budget totals">
    ${statCard('Total budget', money(total), `${monthLabel(state.month)} plan`)}
    ${statCard('Spent so far', money(spent), `${pct(spent / Math.max(total, 1))} of the plan used`, spent > total ? 'bad' : '')}
    ${statCard('Remaining', money(Math.max(total - spent, 0)), total - spent < 0 ? `${money(Math.abs(total - spent))} over the whole plan` : 'Across all categories', total - spent < 0 ? 'bad' : 'good')}
  </section>

  <section class="budget-list" aria-label="Budgets by category">
    ${byCat.map((c) => {
      const left = c.budget - c.spent;
      const status = c.spent > c.budget
        ? `<span class="badge bad">Over by ${money(c.spent - c.budget)}</span>`
        : left < c.budget * 0.15
          ? `<span class="badge warn">Almost there — ${money(left)} left</span>`
          : `<span class="badge good">${money(left)} left</span>`;
      return `<article class="card budget-card">
        <div class="budget-top">
          <h2><span class="cat-icon" style="background:${c.color}">${c.icon}</span>${c.label}</h2>
          ${status}
        </div>
        <p class="budget-figures"><strong>${money(c.spent)}</strong> of ${money(c.budget)}</p>
        ${progressBar(c.spent, c.budget)}
        <form class="budget-edit" data-category="${c.id}">
          <label>Monthly budget ($) <input type="number" name="budget" min="0" step="10" value="${c.budget}" required></label>
          <button class="btn small" type="submit">Update</button>
        </form>
      </article>`;
    }).join('')}
  </section>

  <section class="card tip">
    <h2>How the Riveras set these numbers</h2>
    <p>Housing is fixed (mortgage + insurance). Food is $820 because four people eat at home five nights a week and the weekly GreenMart shop runs $165–$200. Transport covers the car payment, fuel and the kids' bus passes. Anything left at month's end moves to the emergency fund — last month that was $1,917.</p>
  </section>`;
}

// ---------------- Bills ----------------

export function renderBills(state) {
  const bills = billsForMonth(state, state.month);
  const totals = billsTotals(state, state.month);
  const sorted = [...bills].sort((a, b) => a.day - b.day);
  return `
  <section class="page-head">
    <div>
      <h1>Recurring bills</h1>
      <p class="lede">Everything that comes out on a schedule. Tick a bill paid when it clears — the dashboard and the month totals follow.</p>
    </div>
    ${monthNav(state)}
  </section>

  <section class="stats" aria-label="Bill totals">
    ${statCard('Bills this month', money(totals.total), `${totals.count} recurring bills`)}
    ${statCard('Paid', money(totals.paidTotal), `${totals.paidCount} of ${totals.count} marked paid`, 'good')}
    ${statCard('Still to pay', money(totals.remaining), totals.nextDue ? `Next: ${totals.nextDue.name} on the ${totals.nextDue.day}th` : 'All paid', totals.remaining > 0 ? 'warn' : 'good')}
  </section>

  <section class="card" aria-labelledby="bills-list-title">
    <h2 id="bills-list-title">Due in ${monthLabel(state.month)}</h2>
    <ul class="bill-list">
      ${sorted.map((b) => `<li class="bill ${b.paid ? 'paid' : ''}">
        <label class="bill-check">
          <input type="checkbox" data-action="toggle-bill" data-id="${b.id}" ${b.paid ? 'checked' : ''}>
          <span class="bill-day">${b.day}<small>${b.day === 1 ? 'st' : b.day === 2 ? 'nd' : b.day === 3 ? 'rd' : 'th'}</small></span>
        </label>
        <div class="bill-info">
          <strong>${escapeHtml(b.name)}</strong>
          <span class="muted">${categoryById(b.category).label}${b.autopay ? ' · Autopay' : ' · Manual'}${b.note ? ` · ${escapeHtml(b.note)}` : ''}</span>
        </div>
        <strong class="bill-amount">${money(b.amount)}</strong>
        <span class="badge ${b.paid ? 'good' : 'warn'}">${b.paid ? 'Paid' : 'Due'}</span>
      </li>`).join('')}
    </ul>
    <p class="hint">Autopay bills still need a tick — the bank takes the money, this list is how you know it happened.</p>
  </section>

  <section class="card tip">
    <h2>One change worth making</h2>
    <p>The streaming bundle renews on the 21st and the household only opened one of its two services in October. Dropping to a single service saves $13 a month — $156 a year — and the review is already pencilled in for January.</p>
  </section>`;
}

// ---------------- Goals ----------------

export function renderGoals(state) {
  const totals = goalsTotals(state);
  return `
  <section class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p class="lede">What the household is saving for, and how close each goal is. Add money whenever there is spare cash.</p>
    </div>
    ${monthNav(state)}
  </section>

  <section class="stats" aria-label="Goal totals">
    ${statCard('Saved in goals', money(totals.saved), `${state.goals.length} goals running`, 'good')}
    ${statCard('Total target', money(totals.target), 'Across all goals')}
    ${statCard('Overall progress', pct(totals.rate), `${money(totals.target - totals.saved)} still to save`, 'good')}
  </section>

  <section class="goal-list" aria-label="Savings goals">
    ${state.goals.map((g) => `<article class="card goal-card">
      <div class="card-head"><h2>${escapeHtml(g.name)}</h2><span class="badge good">${pct(g.saved / g.target)}</span></div>
      <p class="budget-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)}</p>
      ${progressBar(g.saved, g.target, 'good')}
      <p>${escapeHtml(g.note)}</p>
      <form class="goal-add" data-goal="${g.id}">
        <label>Add to this goal ($) <input type="number" name="amount" min="1" step="5" placeholder="50" required></label>
        <button class="btn small primary" type="submit">Add savings</button>
      </form>
    </article>`).join('')}
  </section>

  <section class="card tip">
    <h2>The rule that makes this work</h2>
    <p>Money moves to goals on payday, not at month's end. $150 goes to the college fund and $200 to the emergency fund on the 1st and the 15th, before anything else is spent — which is why the emergency fund is already 70% funded.</p>
  </section>`;
}

// ---------------- Reports ----------------

export function renderReports(state) {
  const series = historySeries(state);
  const byCat = spendingByCategory(state, state.month);
  const s = monthSummary(state, state.month);
  const insights = monthInsights(state, state.month);
  const bestMonth = [...series].sort((a, b) => (b.income - b.expenses) - (a.income - a.expenses))[0];
  return `
  <section class="page-head">
    <div>
      <h1>Reports &amp; trends</h1>
      <p class="lede">Six months of income against spending, the category breakdown, and what it means for next month.</p>
    </div>
    ${monthNav(state)}
  </section>

  <section class="card" aria-labelledby="trend-title">
    <div class="card-head"><h2 id="trend-title">Income vs expenses — last 6 months</h2>
    <p class="legend-inline"><span class="swatch income"></span> Income <span class="swatch expense"></span> Expenses</p></div>
    ${incomeExpenseBars(series)}
    <p class="hint">Best saving month: <strong>${monthLabel(bestMonth.month)}</strong> — kept ${money(bestMonth.income - bestMonth.expenses)}. August was the tightest: back-to-school costs pushed spending to ${money(series.find((x) => x.month === '2026-08').expenses)}.</p>
  </section>

  <div class="grid-2">
    <section class="card" aria-labelledby="breakdown-title">
      <h2 id="breakdown-title">Spending breakdown — ${monthLabel(state.month)}</h2>
      <table class="tx-table">
        <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th class="num">Share</th></tr></thead>
        <tbody>
        ${byCat.map((c) => `<tr>
          <td><span class="dot" style="background:${c.color}"></span> ${c.label}</td>
          <td class="num">${money(c.spent)}</td>
          <td class="num">${money(c.budget)}</td>
          <td class="num">${pct(c.spent / Math.max(s.expenses, 1))}</td></tr>`).join('')}
        <tr class="total-row"><td><strong>Total</strong></td><td class="num"><strong>${money(s.expenses)}</strong></td><td class="num"><strong>${money(s.budget)}</strong></td><td class="num"><strong>100%</strong></td></tr>
        </tbody>
      </table>
    </section>

    <section class="card" aria-labelledby="insights-title">
      <h2 id="insights-title">What the numbers say</h2>
      <ul class="insight-list">
        ${insights.map((i) => `<li><strong>${escapeHtml(i.title)}</strong><span>${escapeHtml(i.text)}</span></li>`).join('')}
      </ul>
      <p class="hint">Next month's plan: keep food under $800 by planning Thanksgiving leftovers into the first week of December, and revisit the streaming bundle in January as noted on the bills page.</p>
      <p><a class="link" href="#/budgets">Adjust December budgets ›</a></p>
    </section>
  </div>`;
}
