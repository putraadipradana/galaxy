import { CreateCustomerForm } from "./_components/forms/create-customer-form"
import { Metadata } from "next"
import { getCustomersFn } from "@/server/customer"
import { DataTable } from "./_components/data-table"

export const metadata: Metadata = {
  title: "Customers",
  description: "Customers page",
}

export default async function Page() {
  const customers = await getCustomersFn()

  return (
    <div className="mt-6">
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">
            Customers
            <span className="text-[#00C8B3]">.</span>
          </h1>
          <CreateCustomerForm />
        </div>
        <div>
          <DataTable customers={customers} />
        </div>
      </div>
    </div>
  )
}
