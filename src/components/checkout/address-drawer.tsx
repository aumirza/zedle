"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useUserLocation } from "@/hooks/useUserLocation";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  ADDRESS_TYPES,
  type AddressInput,
  type SavedAddress,
} from "@/services/account";
import { MapInput } from "../map/MapInput";
import { AddressTypeIcon } from "./AddressTypeIcon";

const createAddressSchema = (t: (key: string) => string) =>
  z.object({
    address: z.string().trim().min(1, t("validation.address")),
    doorNumber: z.string().trim().min(1, t("validation.doorNumber")),
    city: z.string().trim().min(1, t("validation.city")),
    region: z.string().trim().min(1, t("validation.region")),
    zipCode: z.string().trim().min(5, t("validation.zipCode")),
    type: z.enum(ADDRESS_TYPES),
  });

type AddressFormValues = z.infer<ReturnType<typeof createAddressSchema>>;

const DETAIL_FIELDS = ["doorNumber", "city", "region", "zipCode"] as const;

const toFormValues = (address?: SavedAddress): AddressFormValues => ({
  address: address?.address ?? "",
  doorNumber: address?.doorNumber ?? "",
  city: address?.city ?? "",
  region: address?.region ?? "",
  zipCode: address?.zipCode ?? "",
  type: address?.type ?? "home",
});

interface AddressDrawerProps {
  children: React.ReactNode;
  /** The address to edit; leave out to add a new one. */
  address?: SavedAddress;
  /** The drawer closes once this resolves and shows the error if it rejects. */
  onSubmit: (data: Omit<AddressInput, "isDefault">) => Promise<void>;
}

export function AddressDrawer({
  children,
  address,
  onSubmit,
}: AddressDrawerProps) {
  const t = useTranslations("address");
  const [isOpen, setIsOpen] = useState(false);
  const { location } = useUserLocation();

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(createAddressSchema((key) => t(`form.${key}`))),
    defaultValues: toFormValues(address),
  });
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    if (isOpen) form.reset(toFormValues(address));
  }, [isOpen, address, form]);

  const handleSubmit = async (data: AddressFormValues) => {
    try {
      await onSubmit(data);
      setIsOpen(false);
    } catch (error) {
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="left" className="w-full max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-xl">
            {t(address ? "form.editTitle" : "form.addTitle")}
          </SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col h-full px-4 space-y-6"
          >
            <div className="border border-gray-500">
              {/* Only a visual aid: the backend does not store coordinates. */}
              {!address && (
                <div className="h-56">
                  <MapInput
                    key={`${location?.latitude},${location?.longitude}`}
                    value={{
                      latitude: location?.latitude ?? 0,
                      longitude: location?.longitude ?? 0,
                    }}
                  />
                </div>
              )}

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700 px-2">
                      {t("form.address")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("form.addressPlaceholder")}
                        className="rounded-none border-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="px-2" />
                  </FormItem>
                )}
              />
            </div>

            {/* Form Section */}
            <div className="flex-1 border border-gray-500">
              {DETAIL_FIELDS.map((name) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem className="border-b border-gray-500">
                      <FormLabel className="text-sm font-medium text-gray-700 px-2">
                        {t(`form.${name}`)}
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder={t("form.placeholder")}
                          className="rounded-none border-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="px-2" />
                    </FormItem>
                  )}
                />
              ))}

              {/* Address Type Selection */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem className="h-12 grid grid-cols-3 gap-0">
                    {ADDRESS_TYPES.map((type) => (
                      <Button
                        key={type}
                        type="button"
                        variant={field.value === type ? "default" : "ghost"}
                        size="sm"
                        aria-pressed={field.value === type}
                        onClick={() => field.onChange(type)}
                        className={cn(
                          "h-full rounded-none",
                          type === "work" && "border-x",
                        )}
                      >
                        <AddressTypeIcon type={type} className="h-4 w-4" />
                        {t(`types.${type}`)}
                      </Button>
                    ))}
                  </FormItem>
                )}
              />
            </div>

            {errors.root?.message && (
              <p role="alert" className="text-sm text-destructive">
                {errors.root.message}
              </p>
            )}

            {/* Save Button */}
            <div className="mt-4 flex justify-center py-5">
              <Button
                type="submit"
                className="rounded-none h-12"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? t("form.saving")
                  : t(address ? "form.update" : "form.save")}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
