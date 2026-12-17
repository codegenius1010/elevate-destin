// Environment access that works in Vite (client + SSR builds) and in plain Node (tests, scripts).
// Only VITE_-prefixed variables are exposed to the browser; never put secrets in them.
const viteEnv = import.meta.env ?? {}
const nodeEnv = typeof process !== 'undefined' && process.env ? process.env : {}

export const env = { ...nodeEnv, ...viteEnv }
export const isDev = Boolean(viteEnv.DEV)
