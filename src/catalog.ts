export type Product = {
  id: string
  name: string
  price: number // cents
  group: 'Coffee' | 'Tea & fruit' | 'Bakery' | 'Chocolate'
  description: string
  milk?: boolean
}

// The first three items lead the home page. Prices are integer cents.
export const catalog: Product[] = [
  { id: 'mocha', name: 'Peppermint Mocha', price: 599, group: 'Coffee', milk: true,
    description: 'Espresso, dark chocolate and a finish of crushed peppermint.' },
  { id: 'cocoa', name: 'Hot Chocolate Supreme', price: 499, group: 'Chocolate', milk: true,
    description: 'Steamed cocoa topped with whipped cream and chocolate curls.' },
  { id: 'ginger', name: 'Gingerbread Latte', price: 549, group: 'Coffee', milk: true,
    description: 'Espresso with ginger, brown sugar and a little cinnamon.' },
  { id: 'cold', name: 'Coconut Cold Brew', price: 549, group: 'Coffee', milk: true,
    description: 'Slow-steeped coffee over ice with a splash of coconut cream.' },
  { id: 'berry', name: 'Berry Refresher', price: 499, group: 'Tea & fruit',
    description: 'Tart red berries, fresh lemon and sparkling water over ice.' },
  { id: 'roll', name: 'Cinnamon Roll', price: 399, group: 'Bakery',
    description: 'A soft swirl of cinnamon sugar, baked until golden.' },
  { id: 'blossom', name: 'Cherry Blossom Latte', price: 599, group: 'Coffee', milk: true,
    description: 'A delicate cherry syrup folded into espresso and steamed milk.' },
  { id: 'tea', name: 'Passion Fruit Tea', price: 499, group: 'Tea & fruit',
    description: 'Black tea with passion fruit and fresh mint, served over ice.' },
  { id: 'mango', name: 'Mango Refresher', price: 599, group: 'Tea & fruit',
    description: 'Ripe mango and a bright squeeze of lime, served cold.' }
]

export const picture = (id: string) =>
  '/coffee/' + id + (['mocha','cocoa','ginger','blossom'].includes(id) ? '.webp' : '.jpeg')
export const dollars = (cents: number) => '$' + (cents / 100).toFixed(2)
export const sizes = ['Regular', 'Large']
export const milks = ['Whole', 'Oat', 'Almond']
export type Line = { id: string; size: number; milk: number; qty: number }
export const keyOf = (line: Line) => [line.id, line.size, line.milk].join('-')
export const itemFor = (line: Line) => catalog.find(p => p.id === line.id)!
export const cost = (line: Line) => itemFor(line).price + line.size * 100 + (line.milk ? 60 : 0)
export const options = (line: Line) => [
  itemFor(line).group !== 'Bakery' && sizes[line.size],
  itemFor(line).milk && milks[line.milk] + ' milk'
].filter(Boolean).join(' · ')

export const storageKey = 'brew-barn-demo-v1'
export function readCart(): Line[] {
  try {
    const rows = JSON.parse(localStorage.getItem(storageKey) || '[]')
    if (!Array.isArray(rows)) return []
    const valid = new Map<string, Line>()
    for (const row of rows) {
      const item = row && itemFor(row)
      if (!item || !Number.isInteger(row.qty) || row.qty < 1 || row.qty > 99 ||
          !Number.isInteger(row.size) || !sizes[row.size] ||
          !Number.isInteger(row.milk) || !milks[row.milk] ||
          (!item.milk && row.milk) || (item.group === 'Bakery' && row.size)) continue
      const { id, qty, milk, size } = row
      valid.set(keyOf(row), { id, qty, milk, size })
    }
    return [...valid.values()]
  } catch {
    return []
  }
}
