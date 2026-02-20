"use client"

import { useState } from "react"

import { TokenCard } from "@/components/order/TokenCard"
import { CustomerCard } from "@/components/order/CustomerCard"
import { MetaSelectsCard } from "@/components/order/MetaSelectsCard"
import { ProductsCard } from "@/components/order/ProductsCard"
import { SubmitBar } from "@/components/order/SubmitBar"

import { useToken } from "@/hooks/useToken"
import { useMeta } from "@/hooks/useMeta"

import type { CartLine } from "@/lib/types"

export default function HomePage() {
  const { token, setToken } = useToken()
  const meta = useMeta(token)

  const [orgId, setOrgId] = useState("")
  const [warehouseId, setWarehouseId] = useState("")
  const [payboxId, setPayboxId] = useState("")
  const [priceTypeId, setPriceTypeId] = useState("")
  const [contragentId, setContragentId] = useState<number | null>(null)
  const [lines, setLines] = useState<CartLine[]>([])

  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto max-w-md p-4 space-y-4">
        <h1 className="text-xl font-semibold">TableCRM — Mobile Order</h1>

        <TokenCard token={token} onSave={setToken} />
        <CustomerCard token={token} contragentId={contragentId} setContragentId={setContragentId} />
        <MetaSelectsCard
          orgs={meta.orgs}
          warehouses={meta.warehouses}
          payboxes={meta.payboxes}
          priceTypes={meta.priceTypes}
          orgId={orgId} setOrgId={setOrgId}
          warehouseId={warehouseId} setWarehouseId={setWarehouseId}
          payboxId={payboxId} setPayboxId={setPayboxId}
          priceTypeId={priceTypeId} setPriceTypeId={setPriceTypeId}
        />
        <ProductsCard token={token} lines={lines} setLines={setLines} />
        <SubmitBar
          token={token}
          orgId={orgId}
          warehouseId={warehouseId}
          payboxId={payboxId}
          priceTypeId={priceTypeId}
          contragentId={contragentId}
          lines={lines}
        />
      </div>
    </main>
  )
}