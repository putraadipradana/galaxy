"use client"

import * as React from "react"
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { createTransactionFn } from "@/server/transaction"
import { Plus } from "lucide-react"

export function CreateTransactionForm() {
  const [open, setOpen] = React.useState(false)
  const [type, setType] = React.useState<"income" | "expense">("income")
  const [amount, setAmount] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const isMobile = useIsMobile()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await createTransactionFn({
        type,
        amount: Number(amount),
        description,
      })

      if (!response.success) {
        toast.add({ type: "error", description: response.message })
        return
      }

      setAmount("")
      setDescription("")
      setType("income")
      setOpen(false)
      toast.add({ type: "success", description: response.message })
    } catch (error) {
      console.error(error)
      toast.add({ type: "error", description: "Failed to add transaction." })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      showSwipeHandle={isMobile}
      swipeDirection={isMobile ? "down" : "right"}
    >
      <DrawerTrigger
        render={
          <Button size={isMobile ? "icon-sm" : "default"} variant={"outline"}>
            <Plus />
            <span className="hidden sm:inline-flex">Add transaction</span>
          </Button>
        }
      />
      <DrawerContent className="rounded-none!">
        <DrawerHeader>
          <DrawerTitle>Add transaction</DrawerTitle>
          <DrawerDescription>Record money received or spent.</DrawerDescription>
        </DrawerHeader>
        <form
          id="create-transaction-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto p-4"
        >
          <div className="space-y-2">
            <Label htmlFor="transaction-type">Type</Label>
            <select
              id="transaction-type"
              value={type}
              onChange={(event) =>
                setType(event.target.value as "income" | "expense")
              }
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="transaction-amount">Amount (IDR)</Label>
            <Input
              id="transaction-amount"
              type="number"
              min="0.01"
              max="999999999999.99"
              step="0.01"
              inputMode="decimal"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="transaction-description">Description</Label>
            <Textarea
              id="transaction-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What was this transaction for?"
              className="min-h-24"
            />
          </div>
        </form>
        <DrawerFooter>
          <Button
            type="submit"
            form="create-transaction-form"
            disabled={isSubmitting || !amount || Number(amount) <= 0}
          >
            {isSubmitting ? <Spinner /> : "Save transaction"}
          </Button>
          <DrawerClose render={<Button variant="outline">Cancel</Button>} />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
