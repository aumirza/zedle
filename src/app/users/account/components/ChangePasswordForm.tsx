"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ApiError, getErrorMessage } from "@/lib/api";
import { changePassword } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";
import { toast } from "@/store/toastStore";

const createSchema = (t: (key: string) => string) =>
  z
    .object({
      current: z.string().min(1, t("validation.currentRequired")),
      new: z
        .string()
        .min(8, t("validation.minLength"))
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, t("validation.complexity")),
      confirm: z.string().min(1, t("validation.confirmRequired")),
    })
    .refine((data) => data.new === data.confirm, {
      message: t("validation.mismatch"),
      path: ["confirm"],
    })
    .refine((data) => data.new !== data.current, {
      message: t("validation.same"),
      path: ["new"],
    });

type ChangePasswordValues = z.infer<ReturnType<typeof createSchema>>;

const FIELDS = [
  { name: "current", autoComplete: "current-password" },
  { name: "new", autoComplete: "new-password" },
  { name: "confirm", autoComplete: "new-password" },
] as const;

export function ChangePasswordForm() {
  const t = useTranslations("account.password");
  const [isVisible, setIsVisible] = useState(false);
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(createSchema(t)),
    defaultValues: { current: "", new: "", confirm: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (data: ChangePasswordValues) => {
    const { role, user } = useAuthStore.getState();
    try {
      await changePassword(role ?? "user", user ?? {}, data.current, data.new);
      form.reset();
      toast(t("updated"), { description: t("updatedDescription") });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        form.setError("current", { message: t("wrongCurrent") });
        return;
      }
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {FIELDS.map(({ name, autoComplete }) => (
              <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      {t(name)}
                    </FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          {...field}
                          type={isVisible ? "text" : "password"}
                          autoComplete={autoComplete}
                          className="pr-11"
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setIsVisible(!isVisible)}
                        aria-label={t(isVisible ? "hide" : "show")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {isVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
            {errors.root?.message && (
              <p role="alert" className="text-sm text-destructive">
                {errors.root.message}
              </p>
            )}
            <Button
              type="submit"
              className="w-full h-12 rounded-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? t("submitting") : t("submit")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
