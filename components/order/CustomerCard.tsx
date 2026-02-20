"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { apiGet } from "@/lib/api"
import type { ApiList, Contragent } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

function digits(s: string) {
  return (s || "").replace(/\D/g, "")
}

function labelOf(c: Contragent) {
  const name = c.name ?? c.short_name ?? c.full_name ?? "Без имени"
  const phone = c.phone ?? ""
  return phone ? `${phone} — ${name}` : name
}

export function CustomerCard(props: {
  token: string
  contragentId: number | null
  setContragentId: (v: number | null) => void
}) {
  const { token, contragentId, setContragentId } = props

  const [open, setOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  const [all, setAll] = React.useState<Contragent[]>([])
  const [list, setList] = React.useState<Contragent[]>([])

  // 1) При наличии token — грузим список клиентов (первый экран "select")
  React.useEffect(() => {
    if (!token) return
    let cancelled = false

    ;(async () => {
      try {
        setLoading(true)
        const res = await apiGet<ApiList<Contragent>>("contragents/", token)
        const items = res.result ?? []
        if (!cancelled) {
          setAll(items)
          setList(items.slice(0, 30)) // по умолчанию показываем первые 30
        }
      } catch {
        toast.error("Не удалось загрузить клиентов")
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [token])

  // выбранный объект
  const selected = React.useMemo(
    () => (contragentId == null ? null : all.find((x) => x.id === contragentId) ?? null),
    [contragentId, all]
  )

  // 2) Фильтрация по вводу (локально) + можно добавить серверный поиск позже
  const onSearch = (value: string) => {
    const q = value.trim()
    if (!q) {
      setList(all.slice(0, 30))
      return
    }
    const needle = digits(q)
    const filtered = all.filter((c) => {
      const p = digits(c.phone ?? "")
      const n = (c.name ?? c.short_name ?? c.full_name ?? "").toLowerCase()
      return (needle.length >= 3 && p.includes(needle)) || (q.length >= 2 && n.includes(q.toLowerCase()))
    })
    setList(filtered.slice(0, 50))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Контрагент (поиск по телефону)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">

        {/* Триггер как Select */}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
              disabled={!token || loading}
            >
              {contragentId === null
                ? "— Без имени"
                : selected
                  ? labelOf(selected)
                  : "Выберите клиента"}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>

          <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
            <Command shouldFilter={false}>
              <CommandInput placeholder="Введите номер телефона..." onValueChange={onSearch} />
              <CommandList>
                <CommandEmpty>Ничего не найдено</CommandEmpty>

                <CommandGroup>
                  {/* Без имени */}
                  <CommandItem
                    value="no-name"
                    onSelect={() => {
                      setContragentId(null)
                      setOpen(false)
                    }}
                  >
                    <Check className={cn("mr-2 h-4 w-4", contragentId === null ? "opacity-100" : "opacity-0")} />
                    — Без имени
                  </CommandItem>

                  {/* Результаты */}
                  {list.map((c) => (
                    <CommandItem
                      key={c.id}
                      value={String(c.id)}
                      onSelect={() => {
                        setContragentId(c.id)
                        setOpen(false)
                      }}
                    >
                      <Check className={cn("mr-2 h-4 w-4", contragentId === c.id ? "opacity-100" : "opacity-0")} />
                      <span className="font-semibold">{c.phone ?? ""}</span>
                      <span className="text-muted-foreground">&nbsp;—&nbsp;</span>
                      <span className="text-muted-foreground">
                        {c.name ?? c.short_name ?? c.full_name ?? "Без имени"}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        <div className="text-xs text-muted-foreground">
          {loading ? "Загрузка клиентов..." : "Откройте список или начните вводить телефон для поиска"}
        </div>
      </CardContent>
    </Card>
  )
}