import type { Role, Activity, RasciMatrix, RasciValue } from '../types'
import { RASCI_COLORS, RASCI_LABELS } from './rasciConfig'

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export function exportToHtml(
  roles: Role[],
  activities: Activity[],
  matrix: RasciMatrix
): string {
  const roleHeaders = roles
    .map(
      (r) =>
        `<th style="color:${r.color};border-bottom:3px solid ${r.color};">
          <span class="role-name">${escapeHtml(r.name)}</span>
          ${r.description ? `<span class="role-desc" title="${escapeHtml(r.description)}">ℹ</span>` : ''}
        </th>`
    )
    .join('\n')

  const bodyRows = activities
    .map((activity) => {
      const cells = roles
        .map((role) => {
          const val = (matrix[activity.id]?.[role.id] ?? null) as RasciValue | null
          if (!val) return '<td class="cell-empty"></td>'
          return `<td class="cell-filled"><span class="badge badge-${val.toLowerCase()}" title="${RASCI_LABELS[val]}">${val}</span></td>`
        })
        .join('\n')

      return `<tr>
        <td class="cell-activity">
          <span class="act-name">${escapeHtml(activity.name)}</span>
          ${activity.description ? `<span class="act-desc">${escapeHtml(activity.description)}</span>` : ''}
        </td>
        ${cells}
      </tr>`
    })
    .join('\n')

  const legendItems = (Object.keys(RASCI_LABELS) as RasciValue[])
    .map(
      (k) =>
        `<span class="legend-item" style="border-color:${RASCI_COLORS[k]};color:${RASCI_COLORS[k]};">
          <strong>${k}</strong> — ${RASCI_LABELS[k]}
        </span>`
    )
    .join('\n')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RASCI Matrix</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8fafc;color:#1e293b;padding:2.5rem 2rem}
    h1{font-size:1.75rem;font-weight:800;color:#0f172a;margin-bottom:.25rem}
    .subtitle{color:#64748b;margin-bottom:2rem;font-size:.9rem}
    .wrapper{overflow-x:auto;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,.12),0 4px 16px rgba(0,0,0,.08);background:#fff}
    table{width:100%;border-collapse:collapse;background:#fff;min-width:500px}
    th,td{padding:.75rem 1rem;text-align:left;border:1px solid #e2e8f0}
    thead th{font-weight:700;font-size:.8rem;text-transform:uppercase;letter-spacing:.5px;background:#f8fafc;position:sticky;top:0;z-index:1}
    thead th:first-child{color:#475569;min-width:200px}
    th .role-name{display:block}
    th .role-desc{font-size:.72rem;cursor:help;margin-left:.25rem;opacity:.7}
    tr:hover td{background:#f8fafc}
    .cell-activity{background:#f8fafc;min-width:220px;font-weight:500}
    .act-name{display:block}
    .act-desc{display:block;font-size:.75rem;color:#64748b;margin-top:.15rem}
    .cell-filled{text-align:center}
    .cell-empty{background:rgba(0,0,0,.01)}
    .badge{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;font-weight:800;font-size:.875rem;color:#fff;letter-spacing:0}
    .badge-r{background:#3b82f6}
    .badge-a{background:#ef4444}
    .badge-s{background:#10b981}
    .badge-c{background:#f59e0b}
    .badge-i{background:#8b5cf6}
    .legend{display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1.5rem}
    .legend-item{padding:.3rem .8rem;border:1.5px solid;border-radius:999px;font-size:.8rem}
    .footer{margin-top:1rem;font-size:.75rem;color:#94a3b8}
  </style>
</head>
<body>
  <h1>RASCI Matrix</h1>
  <p class="subtitle">Generated on ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
  <div class="wrapper">
    <table>
      <thead>
        <tr>
          <th>Activity / Role</th>
          ${roleHeaders}
        </tr>
      </thead>
      <tbody>
        ${bodyRows}
      </tbody>
    </table>
  </div>
  <div class="legend">${legendItems}</div>
  <p class="footer">Exported from RASCI Tool</p>
</body>
</html>`
}
