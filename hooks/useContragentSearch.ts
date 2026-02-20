"use client"

import { useState } from "react"
import { apiGet } from "@/lib/api"
import type { ApiList, Contragent, Option } from "@/lib/types"
import { mapContragent } from "@/lib/map"

export function useContragentSearch(token: string) {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Option[]>([])

  const normalize = (s: string) => (s || "").replace(/\D/g, "") // оставим только цифры

  const search = async (phone: string) => {
    if (!token) return
    setLoading(true)
    try {
      // 1) грузим список (можно добавить лимит если есть)
      const res = await apiGet<ApiList<Contragent>>("contragents/", token)

      const needle = normalize(phone)
      const filtered = (res.result ?? []).filter((c) => {
        const p = normalize(c.phone ?? "")
        return needle.length >= 4 ? p.includes(needle) : false
      })

      setResults(filtered.map(mapContragent))
    } finally {
      setLoading(false)
    }
  }

  return { loading, results, search, setResults }
}