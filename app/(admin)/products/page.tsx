import { getProductsFn } from "@/server/product"
import { Metadata } from "next"
import { DataTable } from "./_components/data-table"

export const metadata: Metadata = {
  title: "Products",
  description: "Products page",
}

export default async function Page() {
  const products = await getProductsFn()
  console.log(products)
  return (
    <div className="mt-6">
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">
            Products<span className="text-[#00C8B3]">.</span>
          </h1>
        </div>
        <div>
          <DataTable products={products} />
        </div>
      </div>
    </div>
  )
}
