import type { Organization, Warehouse, Paybox, PriceType, Option, Contragent } from "./types"

export const mapOrg = (o: Organization): Option => ({ id: o.id, label: o.short_name ?? o.full_name ?? `#${o.id}` })
export const mapWarehouse = (w: Warehouse): Option => ({ id: w.id, label: w.name ?? `#${w.id}` })
export const mapPaybox = (p: Paybox): Option => ({ id: p.id, label: p.name ?? `#${p.id}` })
export const mapPriceType = (p: PriceType): Option => ({ id: p.id, label: p.name ?? `#${p.id}` })


export const mapContragent = (c: Contragent): Option => ({
  id: c.id,
  label: c.name ?? c.short_name ?? c.full_name ?? c.phone ?? `#${c.id}`,
})