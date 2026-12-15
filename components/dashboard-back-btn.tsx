"use client"
import { ArrowLeftIcon } from "lucide-react"
import { Button } from "./ui/button"
import { useRouter } from "next/navigation"

export function DashboardBackBtn() {
  const router = useRouter()

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Go Back"
      onClick={() => router.back()}
    >
      <ArrowLeftIcon />
    </Button>
  )
}
