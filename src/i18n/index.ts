import { en } from './en'

export { en }

export function t(key: keyof typeof en, vars?: Record<string, string | number>): string {
  const text: string = en[key]
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (Object.hasOwn(vars, name) ? String(vars[name]) : m))
}
