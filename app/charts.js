// charts.js — hand-rolled SVG charts, no library: a spending donut and a
// grouped income-vs-expenses bar chart. Every number is drawn from the ledger.

import { shortMonthLabel, moneyShort } from './state.js';

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, r, startAngle);
  const [x2, y2] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// Donut of spending by category. `slices` are {label, color, spent} with spent > 0.
// Returns an SVG string with a centre total and a legend-ready layout.
export function spendingDonut(slices, total) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 82;
  const stroke = 30;
  if (!slices.length || total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="No spending yet">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e7e0d4" stroke-width="${stroke}"/>
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">$0</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-sub">spent</text></svg>`;
  }
  let angle = 0;
  const arcs = slices.map((s) => {
    const frac = s.spent / total;
    const start = angle;
    angle += frac * 360;
    const end = angle;
    // Leave a 2-degree gap between slices; a full circle gets a plain ring.
    const gap = frac >= 0.999 ? 0 : 2;
    const d = arcPath(cx, cy, r, start + gap / 2, Math.max(end - gap / 2, start + 0.5));
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-linecap="butt"><title>${s.label}: $${s.spent.toFixed(2)}</title></path>`;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Spending by category, total ${moneyShort(total)}">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#efe9dd" stroke-width="${stroke}"/>
    ${arcs}
    <text x="${cx}" y="${cy - 2}" text-anchor="middle" class="donut-total">${moneyShort(total)}</text>
    <text x="${cx}" y="${cy + 20}" text-anchor="middle" class="donut-sub">spent in month</text></svg>`;
}

// Grouped bars: income (green) vs expenses (rust) across months.
// `series` are {month: 'YYYY-MM', income, expenses}.
export function incomeExpenseBars(series) {
  const width = 640;
  const height = 260;
  const padL = 52;
  const padB = 30;
  const padT = 18;
  const chartW = width - padL - 16;
  const chartH = height - padT - padB;
  const max = Math.max(...series.map((s) => Math.max(s.income, s.expenses)), 1);
  const niceMax = Math.ceil(max / 2000) * 2000;
  const y = (v) => padT + chartH - (v / niceMax) * chartH;
  const groupW = chartW / series.length;
  const barW = Math.min(34, (groupW - 18) / 2);
  const gridlines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const val = niceMax * f;
    return `<line x1="${padL}" y1="${y(val)}" x2="${width - 16}" y2="${y(val)}" class="gridline"/>
      <text x="${padL - 8}" y="${y(val) + 4}" text-anchor="end" class="axis-label">$${(val / 1000).toFixed(val === 0 || val >= 1000 ? 0 : 1)}k</text>`;
  }).join('');
  const bars = series.map((s, i) => {
    const gx = padL + i * groupW + (groupW - barW * 2 - 6) / 2;
    const ih = chartH - (y(s.income) - padT);
    const eh = chartH - (y(s.expenses) - padT);
    return `<rect x="${gx.toFixed(1)}" y="${y(s.income).toFixed(1)}" width="${barW}" height="${Math.max(ih, 1).toFixed(1)}" rx="3" class="bar-income"><title>${shortMonthLabel(s.month)} income ${moneyShort(s.income)}</title></rect>
      <rect x="${(gx + barW + 6).toFixed(1)}" y="${y(s.expenses).toFixed(1)}" width="${barW}" height="${Math.max(eh, 1).toFixed(1)}" rx="3" class="bar-expense"><title>${shortMonthLabel(s.month)} expenses ${moneyShort(s.expenses)}</title></rect>
      <text x="${(padL + i * groupW + groupW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis-label">${shortMonthLabel(s.month)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="barchart" role="img" aria-label="Income versus expenses, last six months">
    ${gridlines}${bars}
    <line x1="${padL}" y1="${padT + chartH}" x2="${width - 16}" y2="${padT + chartH}" class="axis-line"/></svg>`;
}

// Horizontal progress bar used for budgets and goals (pure HTML, not SVG).
export function progressBar(used, limit, tone) {
  const ratio = limit > 0 ? Math.min(used / limit, 1) : 0;
  const over = limit > 0 && used > limit;
  return `<div class="progress" role="progressbar" aria-valuenow="${Math.round(ratio * 100)}" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-fill ${over ? 'over' : tone || ''}" style="width:${(ratio * 100).toFixed(1)}%"></div></div>`;
}
