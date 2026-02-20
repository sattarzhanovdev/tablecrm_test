"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function TokenCard({ token, onSave }: { token: string; onSave: (t: string) => void }) {
  const [value, setValue] = useState("")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Токен кассы</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input placeholder="Введите token..." value={value} onChange={(e) => setValue(e.target.value)} />
        <Button
          className="w-full"
          onClick={() => {
            if (!value.trim()) return toast.error("Введите токен")
            onSave(value.trim())
            setValue("")
            toast.success("Токен сохранён")
          }}
        >
          Сохранить
        </Button>

        {token && <div className="text-sm text-green-500">Токен установлен</div>}
      </CardContent>
    </Card>
  )
}