/* eslint-disable react/no-children-prop */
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
import { FilePen } from "lucide-react"
import { z } from "zod"
import { useForm } from "@tanstack/react-form"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { updateOrderFn } from "@/server/order"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface EditOrderFormProps {
  order: {
    id: string
    customerId: string
    vehicleId: string
    plateNumber: string
  }
  customers: {
    id: string
    name: string
  }[]
  vehicles: {
    id: string
    manufacturer: { name: string } | null
    series: { name: string } | null
  }[]
}

const formSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  vehicleId: z.string().min(1, "Vehicle is required"),
  plateNumber: z.string().min(1, "Plate number is required"),
})

export function EditOrderForm({
  order,
  customers,
  vehicles,
}: EditOrderFormProps) {
  const [open, setOpen] = React.useState(false)
  const isMobile = useIsMobile()

  const form = useForm({
    defaultValues: {
      customerId: order.customerId,
      vehicleId: order.vehicleId,
      plateNumber: order.plateNumber,
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }: { value: z.infer<typeof formSchema> }) => {
      try {
        const response = await updateOrderFn({
          orderId: order.id,
          customerId: value.customerId,
          vehicleId: value.vehicleId,
          plateNumber: value.plateNumber,
        })

        if (response.success) {
          toast.add({ type: "success", description: response.message })
          setOpen(false)
        } else {
          toast.add({ type: "error", description: response.message })
        }
      } catch (error) {
        console.error(error)
        toast.add({ type: "error", description: "Failed to update order." })
      }
    },
  })

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      showSwipeHandle={isMobile}
      swipeDirection={isMobile ? "down" : "right"}
    >
      <DrawerTrigger
        render={
          <Button size={isMobile ? "icon-sm" : "default"} variant="outline">
            <FilePen />
            <span className="hidden sm:inline-flex">Edit Order</span>
          </Button>
        }
      />
      <DrawerContent className="rounded-none!">
        <DrawerHeader>
          <DrawerTitle>Edit Order</DrawerTitle>
          <DrawerDescription>
            Update the customer, vehicle, and plate number for this order.
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex-1 overflow-y-auto p-4">
          <form
            id="edit-order-form"
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field
                name="customerId"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Customer</FieldLabel>
                      <Select
                        items={customers.map((customer) => ({
                          label: customer.name,
                          value: customer.id,
                        }))}
                        onValueChange={(value) =>
                          field.handleChange(value ?? "")
                        }
                        value={field.state.value}
                      >
                        <SelectTrigger className="w-45">
                          <SelectValue placeholder="Customer" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {customers.map((customer) => (
                              <SelectItem key={customer.id} value={customer.id}>
                                {customer.name}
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
                name="vehicleId"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Vehicle</FieldLabel>
                      <Select
                        items={vehicles.map((vehicle) => ({
                          label: `${vehicle.manufacturer?.name} ${vehicle.series?.name ?? ""}`,
                          value: vehicle.id,
                        }))}
                        onValueChange={(value) =>
                          field.handleChange(value ?? "")
                        }
                        value={field.state.value}
                      >
                        <SelectTrigger className="w-45">
                          <SelectValue placeholder="Vehicle" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {vehicles.map((vehicle) => (
                              <SelectItem
                                key={vehicle.id}
                                value={vehicle.id}
                                className="capitalize"
                              >
                                {`${vehicle.manufacturer?.name} ${vehicle.series?.name}`}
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
                name="plateNumber"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Plate Number</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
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
                  form="edit-order-form"
                  disabled={!canSubmit}
                >
                  {isSubmitting ? <Spinner /> : "Save Changes"}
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
  )
}
