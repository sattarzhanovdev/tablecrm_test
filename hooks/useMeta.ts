"use client"

import { useEffect, useState } from "react"
import { apiGet } from "@/lib/api"
import type { ApiList, Organization, Warehouse, Paybox, PriceType, Option } from "@/lib/types"
import { mapOrg, mapWarehouse, mapPaybox, mapPriceType } from "@/lib/map"

export function useMeta(token: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [orgs, setOrgs] = useState<Option[]>([])
  const [warehouses, setWarehouses] = useState<Option[]>([])
  const [payboxes, setPayboxes] = useState<Option[]>([])
  const [priceTypes, setPriceTypes] = useState<Option[]>([])

  useEffect(() => {
    if (!token) return
    let cancelled = false

    ;(async () => {
      try {
        setLoading(true)
        setError(null)

        const [orgRes, whRes, pbRes, ptRes] = await Promise.all([
          apiGet<ApiList<Organization>>("organizations/", token),
          apiGet<ApiList<Warehouse>>("warehouses/", token),
          apiGet<ApiList<Paybox>>("payboxes/", token),
          apiGet<ApiList<PriceType>>("price_types/", token),
        ])

        if (cancelled) return

        setOrgs((orgRes.result ?? []).map(mapOrg))
        setWarehouses((whRes.result ?? []).map(mapWarehouse))
        setPayboxes((pbRes.result ?? []).map(mapPaybox))
        setPriceTypes((ptRes.result ?? []).map(mapPriceType))
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Ошибка загрузки справочников")
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [token])

  return { loading, error, orgs, warehouses, payboxes, priceTypes }
}