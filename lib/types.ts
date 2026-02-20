export type ApiList<T> = { result: T[]; count: number }

export type Organization = { id: number; short_name?: string | null; full_name?: string | null }
export type Warehouse = { id: number; name?: string | null }
export type Paybox = { id: number; name?: string | null }
export type PriceType = { id: number; name?: string | null }

export type Option = { id: number; label: string }

export type Contragent = {
  id: number
  phone?: string | null
  name?: string | null
  full_name?: string | null
  short_name?: string | null
}

export type Nomenclature = {
  id: number
  name?: string | null
  sku?: string | null
  price?: number | null
}

export type CartLine = {
  nomenclature_id: number
  name: string
  quantity: number
  price: number
}