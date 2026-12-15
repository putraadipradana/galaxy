export { cn } from "cn"

export function formatRupiah(value: number | string | null | undefined) {
  const amount = Number(value)

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
}
