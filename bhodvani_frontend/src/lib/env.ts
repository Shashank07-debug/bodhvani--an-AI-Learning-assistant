const rawApiUrl = (import.meta.env.VITE_API_URL as string | undefined) ?? "";

export const env = {
  apiUrl: (rawApiUrl || "https://bodhvani.duckdns.org").replace(/\/+$/, ""),
  googleClientId: ((import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? "").trim(),
  isDev: Boolean(import.meta.env.DEV),
} as const;
