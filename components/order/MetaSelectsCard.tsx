"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select"
import type { Option } from "@/lib/types"

export function MetaSelectsCard(props: {
  orgs: Option[]
  warehouses: Option[]
  payboxes: Option[]
  priceTypes: Option[]
  orgId: string
  warehouseId: string
  payboxId: string
  priceTypeId: string
  setOrgId: (v: string) => void
  setWarehouseId: (v: string) => void
  setPayboxId: (v: string) => void
  setPriceTypeId: (v: string) => void
}) {
  const {
    orgs, warehouses, payboxes, priceTypes,
    orgId, warehouseId, payboxId, priceTypeId,
    setOrgId, setWarehouseId, setPayboxId, setPriceTypeId
  } = props

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Параметры продажи</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Field label="Счет">
          <Select value={payboxId} onValueChange={setPayboxId}>
            <SelectTrigger><SelectValue placeholder="Выберите счет" /></SelectTrigger>
            <SelectContent>
              {payboxes.map(o => <SelectItem key={o.id} value={String(o.id)}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Организация">
          <Select value={orgId} onValueChange={setOrgId}>
            <SelectTrigger><SelectValue placeholder="Выберите организацию" /></SelectTrigger>
            <SelectContent>
              {orgs.map(o => <SelectItem key={o.id} value={String(o.id)}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Склад">
          <Select value={warehouseId} onValueChange={setWarehouseId}>
            <SelectTrigger><SelectValue placeholder="Выберите склад" /></SelectTrigger>
            <SelectContent>
              {warehouses.map(o => <SelectItem key={o.id} value={String(o.id)}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Тип цен">
          <Select value={priceTypeId} onValueChange={setPriceTypeId}>
            <SelectTrigger><SelectValue placeholder="Выберите тип цен" /></SelectTrigger>
            <SelectContent>
              {priceTypes.map(o => <SelectItem key={o.id} value={String(o.id)}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </CardContent>
    </Card>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="text-sm text-muted-foreground">{label}</div>
      {children}
    </div>
  )
}