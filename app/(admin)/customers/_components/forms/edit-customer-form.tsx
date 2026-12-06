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
import { Trash2, UserPen } from "lucide-react"
import { z } from "zod"
import { useForm } from "@tanstack/react-form"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { Textarea } from "@/components/ui/textarea"
import { deleteCustomerFn, editCustomerFn } from "@/server/customer"
import { useRouter } from "next/navigation"
import { Customer } from "@/lib/db/schema"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.email("Invalid email address").min(1, "Email is required"),
  phone: z.string().min(1, "Phone is required"),
  address: z.string().min(1, "Address is required"),
})

interface EditCustomerProps {
  customer?: Customer
}

export function EditCustomerForm({ customer }: EditCustomerProps) {
  const [open, setOpen] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const router = useRouter()
  const isMobile = useIsMobile()

  const form = useForm({
    defaultValues: {
      name: customer?.name || "",
      email: customer?.email || "",
      phone: customer?.phone || "",
      address: customer?.address || "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }: { value: z.infer<typeof formSchema> }) => {
      try {
        if (customer) {
          const response = await editCustomerFn({
            id: customer.id,
            ...value,
          })

          if (response.message) {
            router.refresh()
            toast.add({
              type: "success",
              description: `${customer.name} ${response.message}`,
            })
            setOpen(false)
          } else {
            toast.add({
              type: "error",
              description: `${response.message}`,
            })
          }
        }
      } catch (error) {
        console.error(error)
      }
    },
  })

  const handleDelete = async () => {
    try {
      setIsLoading(true)

      if (customer) {
        const response = await deleteCustomerFn(customer.id)
        router.push("/customers")

        if (response.message) {
          toast.add({
            type: "success",
            description: `${customer.name} ${response.message}`,
          })
        } else {
          toast.add({
            type: "error",
            description: `${response.message}`,
          })
        }
      }
    } catch (error) {
      console.log(error)
    } finally {
      setIsLoading(false)
      setOpen(false)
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
          <Button
            size={`${isMobile ? "icon-sm" : "default"}`}
            variant="outline"
          >
            <UserPen />
            <span className="hidden sm:inline-flex">Edit Customer</span>
          </Button>
        }
      ></DrawerTrigger>
      <DrawerContent className="rounded-none!">
        <DrawerHeader>
          <div className="flex justify-between">
            <div>
              <DrawerTitle>Edit Customer</DrawerTitle>

              <DrawerDescription>
                Please fill out the form below to edit the customer.
              </DrawerDescription>
            </div>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    onClick={handleDelete}
                    variant={"destructive"}
                    size={"icon-sm"}
                    className="mt-1.5"
                  >
                    {isLoading ? <Spinner /> : <Trash2 />}
                  </Button>
                }
              >
                <UserPen />
                <span className="hidden sm:inline-flex">Edit Customer</span>
              </TooltipTrigger>
              <TooltipContent>
                <p>Delete customer</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </DrawerHeader>
        <div className="flex-1 overflow-y-auto p-4">
          <form
            id="create-customer-form"
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field
                name="name"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Name</FieldLabel>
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
              <form.Field
                name="email"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        type="email"
                        autoComplete="off"
                      />
                      <FieldDescription>
                        Email must be a valid email address for sending invoices
                      </FieldDescription>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              />
              <form.Field
                name="phone"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Phone</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        type="tel"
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
                name="address"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Address</FieldLabel>
                      <Textarea
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        className="min-h-24"
                        autoComplete="off"
                      />
                      <FieldDescription>
                        Enter the customer&apos;s full address
                      </FieldDescription>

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
                  form="create-customer-form"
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
