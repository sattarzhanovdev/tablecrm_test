"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { apiPost } from "@/lib/api"
import type { CartLine } from "@/lib/types"
import { toast } from "sonner"

function toInt(v: string) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export function SubmitBar(props: {
  token: string
  orgId: string
  warehouseId: string
  payboxId: string
  priceTypeId: string
  contragentId: number | null
  lines: CartLine[]
}) {
  const { token, orgId, warehouseId, payboxId, priceTypeId, contragentId, lines } = props

  const total = lines.reduce((s, l) => s + l.quantity * l.price, 0)
  const goodsTotal = lines.length

  const nowUnix = () => Math.floor(Date.now() / 1000)

  function generateOrderNumber() {
    const rand = Math.floor(Math.random() * 1000)
    return `order-${rand}`
  }
  const buildPayload = (conduct: boolean) => {
    const payload: any = {
      priority: 0,
      number: generateOrderNumber(),
      dated: nowUnix(),
      operation: "Заказ",
      comment: null,
      tax_included: true,
      tax_active: true,
      tags: "",
      settings: {},
      warehouse: toInt(warehouseId),
      organization: toInt(orgId),
      paid_rubles: String(total), // лучше строкой "50.00" как в примере
      paid_lt: 0,
      status: conduct,  
      price_type: priceTypeId,

      // ВАЖНО: goods вместо positions
      goods: lines.map((l) => ({
        price: l.price,
        quantity: l.quantity,
        unit: 116,          // TODO: если найдёшь unit в nomenclature — подставишь
        discount: 0,
        sum_discounted: 0,  // можно оставить 0, сервер посчитает
        nomenclature: l.nomenclature_id,
      })),
    }

    if (contragentId != null) payload.contragent = contragentId

    // conduct пока оставь, но если не работает — уберём/переименуем по swagger
    payload.conduct = conduct

    return payload
  }

  const validate = () => {
    if (!token) return "Нет токена"
    if (!orgId) return "Не выбрана организация"
    if (!warehouseId) return "Не выбран склад"
    if (!payboxId) return "Не выбран счет"
    if (!priceTypeId) return "Не выбран тип цен"
    if (lines.length === 0) return "Добавьте хотя бы 1 товар"
    return null
  }

  const submit = async (conduct: boolean) => {
    const err = validate()
    if (err) return toast.error(err)

    try {
      const payload = buildPayload(conduct)
      const res = await apiPost("docs_sales/", token, [payload])

      console.log("CREATE SALE RES:", res)

      const created = Array.isArray(res) ? res[0] : res

      toast.success(
        conduct
          ? `Создано и проведено: № ${created?.number ?? ""}`
          : `Заказ создан: № ${created?.number ?? ""}`
      )

    } catch (e: any) {
      console.error(e)
      toast.error("Ошибка создания продажи")
    }
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Итого товаров</span>
          <span className="font-semibold">{goodsTotal}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Итого</span>
          <span className="font-semibold">{total}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button onClick={() => submit(false)}>Создать</Button>
          <Button variant="outline" onClick={() => submit(true)}>
            Создать и провести
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}