/* eslint-disable react/no-children-prop */
"use client"

import * as React from "react"
import { z } from "zod"
import { useForm } from "@tanstack/react-form"
import { Plus } from "lucide-react"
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { formatRupiah } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { createOrderItemFn } from "@/server/order"

interface Product {
  id: string
  name: string
  sku: string
  price: string
}

interface AddItemFormProps {
  orderId: string
  products: Product[]
}

const formSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  quantity: z.string().min(1, "Quantity is required"),
  unitPrice: z.string().min(1, "Unit price is required"),
})

export function AddItemForm({ orderId, products }: AddItemFormProps) {
  const [open, setOpen] = React.useState(false)
  const isMobile = useIsMobile()

  const form = useForm({
    defaultValues: {
      productId: "",
      quantity: "1",
      unitPrice: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const quantity = Number(value.quantity)
      const unitPrice = Number(value.unitPrice)

      if (!Number.isInteger(quantity) || quantity < 1) {
        toast.add({
          type: "error",
          description: "Quantity must be at least 1.",
        })
        return
      }
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        toast.add({ type: "error", description: "Unit price must be valid." })
        return
      }

      const response = await createOrderItemFn({
        orderId,
        productId: value.productId,
        quantity,
        unitPrice: String(Math.round(unitPrice)),
      })

      if (response.success) {
        form.reset()
        toast.add({
          type: "success",
          description: `Order item ${response.message}`,
        })
        setOpen(false)
      } else {
        toast.add({ type: "error", description: response.message })
      }
    },
  })

  const selectProduct = (
    productId: string,
    setUnitPrice: (value: string) => void
  ) => {
    form.setFieldValue("productId", productId)
    const selectedProduct = products.find((product) => product.id === productId)
    if (selectedProduct) setUnitPrice(selectedProduct.price)
  }

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        showSwipeHandle={isMobile}
        swipeDirection={isMobile ? "down" : "right"}
      >
        <DrawerTrigger
          render={
            <Button
              size={isMobile ? "icon-sm" : "default"}
              variant="outline"
              onClick={() => setOpen(true)}
            >
              <Plus />
              <span className="hidden sm:inline-flex">Add Item</span>
            </Button>
          }
        />
        <DrawerContent className="rounded-none!">
          <DrawerHeader>
            <DrawerTitle>Add Item</DrawerTitle>
            <DrawerDescription>
              Add a product and quantity to this order.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <form
              id="add-order-item-form"
              onSubmit={(event) => {
                event.preventDefault()
                form.handleSubmit()
              }}
            >
              <FieldGroup>
                <form.Field
                  name="productId"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Product</FieldLabel>
                        <Select
                          items={products.map((product) => ({
                            label: `${product.name} (${product.sku})`,
                            value: product.id,
                          }))}
                          onValueChange={(value) => {
                            const productId = value ?? ""
                            selectProduct(productId, (price) =>
                              form.setFieldValue("unitPrice", price)
                            )
                          }}
                          value={field.state.value}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {products.map((product) => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.name} ({product.sku})
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                />
                <form.Field
                  name="quantity"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Quantity</FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          type="number"
                          min="1"
                          step="1"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          aria-invalid={isInvalid}
                          autoComplete="off"
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                />
                <form.Field
                  name="unitPrice"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Unit Price</FieldLabel>
                        <InputGroup>
                          <InputGroupAddon>
                            <InputGroupText>Rp</InputGroupText>
                          </InputGroupAddon>
                          <InputGroupInput
                            id={field.name}
                            name={field.name}
                            type="number"
                            min="0"
                            step="1"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) =>
                              field.handleChange(event.target.value)
                            }
                            aria-invalid={isInvalid}
                            autoComplete="off"
                          />
                        </InputGroup>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                />
                <form.Subscribe
                  selector={(state) => [
                    state.values.quantity,
                    state.values.unitPrice,
                  ]}
                  children={([quantity, unitPrice]) => {
                    const total = Number(quantity) * Number(unitPrice)
                    return (
                      <div className="flex items-center justify-between border-t pt-4">
                        <span className="text-muted-foreground">
                          Line Total
                        </span>
                        <span className="font-semibold">
                          {formatRupiah(Number.isFinite(total) ? total : 0)}
                        </span>
                      </div>
                    )
                  }}
                />
              </FieldGroup>
            </form>
          </div>
          <DrawerFooter>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
              children={([canSubmit, isSubmitting]) => (
                <>
                  <Button
                    type="submit"
                    form="add-order-item-form"
                    disabled={!canSubmit || isSubmitting}
                  >
                    {isSubmitting ? <Spinner /> : "Add Item"}
                  </Button>
                  <DrawerClose
                    render={<Button variant="outline">Cancel</Button>}
                  />
                </>
              )}
            />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}
