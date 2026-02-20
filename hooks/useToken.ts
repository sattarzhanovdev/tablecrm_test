"use client"

import { useEffect, useState } from "react"
import { loadToken, saveToken, clearToken } from "@/lib/storage"

export function useToken() {
  const [token, setToken] = useState("")

  useEffect(() => {
    setToken(loadToken())
  }, [])

  const setAndPersist = (value: string) => {
    saveToken(value)
    setToken(value)
  }

  const reset = () => {
    clearToken()
    setToken("")
  }

  return { token, setToken: setAndPersist, reset }
}