"use client"

import * as React from "react"
import { Plus, Minus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { apiGet } from "@/lib/api"
import type { ApiList, Nomenclature, CartLine } from "@/lib/types"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

function safePrice(n: Nomenclature) {
  const p = Number(n.price ?? 0)
  return Number.isFinite(p) ? p : 0
}

export function ProductsCard(props: {
  token: string
  lines: CartLine[]
  setLines: (v: CartLine[]) => void
}) {
  const { token, lines, setLines } = props

  const [q, setQ] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [results, setResults] = React.useState<Nomenclature[]>([])
  const [open, setOpen] = React.useState(false)
  const [all, setAll] = React.useState<Nomenclature[]>([])

  React.useEffect(() => {
    if (!token) return
    let cancelled = false

    ;(async () => {
      try {
        // берем стартовый список, чтобы показывать при клике в input
        const res = await apiGet<ApiList<Nomenclature>>("nomenclature/", token, {limit: 10})
        const items = res.result ?? []
        if (!cancelled) {
          setAll(items.slice(0, 50))      // показываем первые 50
          setResults(items.slice(0, 50))  // и сразу в results
        }
      } catch {
        // не обязательно спамить тостом при старте, но можно:
        // toast.error("Не удалось загрузить товары")
      }
    })()

    return () => { cancelled = true }
  }, [token])
  // Поиск товаров (debounce)
  React.useEffect(() => {
    if (!token) return

    const query = q.trim()

    if (!query) {
      setResults(all)
      return
    }

    const t = setTimeout(async () => {
      try {
        setLoading(true)

        const res = await apiGet<ApiList<Nomenclature>>("nomenclature/", token, { search: query })

        let list = res.result ?? []
        const low = query.toLowerCase()
        list = list.filter((x) => (x.name ?? "").toLowerCase().includes(low)).slice(0, 50)

        setResults(list)
      } catch {
        toast.error("Ошибка поиска товаров")
      } finally {
        setLoading(false)
      }
    }, 350)

    return () => clearTimeout(t)
  }, [q, token, all])

  const add = (n: Nomenclature) => {
    const id = n.id
    const name = n.name ?? `Товар #${id}`
    const price = safePrice(n)

    const existing = lines.find((l) => l.nomenclature_id === id)
    if (existing) {
      setLines(
        lines.map((l) =>
          l.nomenclature_id === id ? { ...l, quantity: l.quantity + 1 } : l
        )
      )
      return
    }

    setLines([{ nomenclature_id: id, name, quantity: 1, price }, ...lines])
  }

  const inc = (id: number) =>
    setLines(lines.map((l) => (l.nomenclature_id === id ? { ...l, quantity: l.quantity + 1 } : l)))

  const dec = (id: number) =>
    setLines(
      lines
        .map((l) =>
          l.nomenclature_id === id ? { ...l, quantity: Math.max(1, l.quantity - 1) } : l
        )
    )

  const remove = (id: number) => setLines(lines.filter((l) => l.nomenclature_id !== id))

  const changePrice = (id: number, value: string) => {
    const p = Number(value.replace(",", "."))
    setLines(
      lines.map((l) =>
        l.nomenclature_id === id ? { ...l, price: Number.isFinite(p) ? p : 0 } : l
      )
    )
  }

  const total = lines.reduce((s, l) => s + l.quantity * l.price, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Товары</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <Input
          placeholder="Поиск товара..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => {
            setOpen(true)
            // если поле пустое — покажем all
            if (!q.trim()) setResults(all)
          }}
          onBlur={() => {
            // небольшая задержка, чтобы клик по товару успел сработать
            setTimeout(() => setOpen(false), 150)
          }}
        />

        {loading && <div className="text-sm text-muted-foreground">Поиск...</div>}

        {open && results.length > 0 && (
          <div className="rounded-md border">
            {results.map((n) => (
              <button
                key={n.id}
                className="w-full text-left px-3 py-2 hover:bg-muted flex items-center justify-between"
                onClick={() => add(n)}
                type="button"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium">{n.name ?? `Товар #${n.id}`}</div>
                  <div className="text-xs text-muted-foreground">ID: {n.id}</div>
                </div>
                <div className="text-sm text-muted-foreground">
                  + Добавить
                </div>
              </button>
            ))}
          </div>
        )}

        <Separator />

        <div className="space-y-2">
          <div className="text-sm font-medium">Корзина</div>

          {lines.length === 0 ? (
            <div className="text-sm text-muted-foreground">Товары не добавлены</div>
          ) : (
            <div className="space-y-2">
              {lines.map((l) => (
                <div key={l.nomenclature_id} className="rounded-md border p-3">
                  <div className="font-medium">{l.name}</div>

                  <div className="mt-2 flex items-center gap-2">
                    <Button size="icon" variant="outline" onClick={() => dec(l.nomenclature_id)}>
                      <Minus className="h-4 w-4" />
                    </Button>

                    <div className="w-10 text-center">{l.quantity}</div>

                    <Button size="icon" variant="outline" onClick={() => inc(l.nomenclature_id)}>
                      <Plus className="h-4 w-4" />
                    </Button>

                    <div className="ml-auto flex items-center gap-2">
                      <Input
                        className="w-24"
                        value={String(l.price)}
                        onChange={(e) => changePrice(l.nomenclature_id, e.target.value)}
                        inputMode="decimal"
                      />
                      <Button size="icon" variant="ghost" onClick={() => remove(l.nomenclature_id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-2 text-sm text-muted-foreground">
                    Сумма: {l.quantity * l.price}
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Итого</span>
                <span className="font-semibold">{total}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}