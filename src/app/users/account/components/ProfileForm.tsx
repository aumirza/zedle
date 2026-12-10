"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getErrorMessage } from "@/lib/api";
import { type AccountProfile, updateProfile } from "@/services/account";
import { useAuthStore } from "@/store/authStore";
import { toast } from "@/store/toastStore";

const GENDERS = ["Male", "Female", "Other"] as const;

const createSchema = (fullNameRequired: string) =>
  z.object({
    fullName: z.string().trim().min(1, fullNameRequired),
    gender: z.string(),
    dateOfBirth: z.string(),
  });

type ProfileValues = z.infer<ReturnType<typeof createSchema>>;

const toFormValues = (profile: AccountProfile): ProfileValues => ({
  fullName: profile.fullName ?? "",
  gender:
    GENDERS.find(
      (gender) => gender.toLowerCase() === profile.gender?.toLowerCase(),
    ) ?? "",
  dateOfBirth: profile.dateOfBirth ?? "",
});

const labelClassName = "text-sm font-medium text-gray-700";

export function ProfileForm({ profile }: { profile: AccountProfile }) {
  const t = useTranslations("account");
  const form = useForm<ProfileValues>({
    resolver: zodResolver(createSchema(t("fullNameRequired"))),
    defaultValues: toFormValues(profile),
  });
  const { errors, isDirty, isSubmitting } = form.formState;

  const onSubmit = async (values: ProfileValues) => {
    try {
      const updated = await updateProfile({ ...profile, ...values });
      form.reset(toFormValues(updated));
      // Keep the name in the header in step.
      const { user, setUser } = useAuthStore.getState();
      setUser({ ...user, fullName: updated.fullName });
      toast(t("saved"));
    } catch (error) {
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClassName}>{t("fullName")}</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <dl className="grid gap-4 sm:grid-cols-2">
            {(["email", "mobileNumber"] as const).map((name) => (
              <div key={name}>
                <dt className={labelClassName}>{t(name)}</dt>
                <dd className="break-words text-gray-600">
                  {profile[name] || "-"}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-muted-foreground">{t("loginHint")}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClassName}>{t("gender")}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("genderPlaceholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {GENDERS.map((gender) => (
                      <SelectItem key={gender} value={gender}>
                        {t(`genders.${gender}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClassName}>
                  {t("dateOfBirth")}
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    autoComplete="bday"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {errors.root?.message && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.message}
          </p>
        )}
        <Button
          type="submit"
          className="w-full h-12 rounded-full"
          disabled={!isDirty || isSubmitting}
        >
          {isSubmitting ? t("saving") : t("save")}
        </Button>
      </form>
    </Form>
  );
}
