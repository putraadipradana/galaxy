import { Separator } from "@/components/ui/separator"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Transactions",
  description: "Transactions page",
}

export default function Page() {
  return (
    <div className="mt-6">
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">
            Transactions<span className="text-[#00C8B3]">.</span>
          </h1>
        </div>
        <Separator />
      </div>
    </div>
  )
}
