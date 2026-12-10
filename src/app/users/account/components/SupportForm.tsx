"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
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
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api";
import { createSupportTicket } from "@/services/account";
import { toast } from "@/store/toastStore";

const createSchema = (t: (key: string) => string) =>
  z.object({
    issue: z.string().trim().min(1, t("issueRequired")),
    description: z.string().trim().min(1, t("descriptionRequired")),
  });

type SupportValues = z.infer<ReturnType<typeof createSchema>>;

export function SupportForm() {
  const t = useTranslations("account.support");
  const form = useForm<SupportValues>({
    resolver: zodResolver(createSchema(t)),
    defaultValues: { issue: "", description: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (values: SupportValues) => {
    try {
      await createSupportTicket(values);
      form.reset();
      toast(t("sent"), { description: t("sentDescription") });
    } catch (error) {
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
            <FormField
              control={form.control}
              name="issue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t("issue")}
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("issuePlaceholder")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t("description")}
                  </FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={4} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
