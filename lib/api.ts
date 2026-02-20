export async function apiGet<T>(
  path: string,
  token: string,
  params: Record<string, string | number | undefined> = {}
): Promise<T> {
  const base = "https://app.tablecrm.com/api/v1/"
  const url = new URL(path, base)

  url.searchParams.set("token", token)

  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue
    url.searchParams.set(k, String(v))
  }

  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export async function apiPost<T>(path: string, token: string, body: unknown): Promise<T> {
  const base = "https://app.tablecrm.com/api/v1/"
  const url = new URL(path, base)
  url.searchParams.set("token", token)

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(text || `HTTP ${res.status}`)
  }

  return res.json()
}