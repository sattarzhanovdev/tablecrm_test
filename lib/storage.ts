const KEY = "tablecrm_token"

export function loadToken() {
  if (typeof window === "undefined") return ""
  return localStorage.getItem(KEY) ?? ""
}

export function saveToken(token: string) {
  localStorage.setItem(KEY, token)
}

export function clearToken() {
  localStorage.removeItem(KEY)
}