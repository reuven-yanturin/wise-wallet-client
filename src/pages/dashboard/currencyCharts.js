export function groupByCurrency(rows) {
  const groups = new Map()
  for (const row of rows) {
    if (!/^[A-Z]{3}$/.test(row.currency)) continue
    if (!groups.has(row.currency)) groups.set(row.currency, [])
    groups.get(row.currency).push(row)
  }

  return Array.from(groups, ([currency, rows]) => ({
    currency,
    rows,
    format: new Intl.NumberFormat(undefined, { style: 'currency', currency }).format
  }))
}
