"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useState } from "react";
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
import { getErrorMessage } from "@/lib/api";
import {
  type AuthSession,
  parseRole,
  requestPasswordReset,
  savePasswordResetSession,
  verifyPasswordResetOtp,
} from "@/services/auth";
import { OtpVerificationDialog } from "../components/OtpVerificationDialog";

const createForgotPasswordSchema = (t: (key: string) => string) =>
  z.object({
    email: z
      .string()
      .trim()
      .min(1, t("validation.emailRequired"))
      .email(t("validation.invalidEmail")),
  });

type ForgotPasswordForm = z.infer<
  ReturnType<typeof createForgotPasswordSchema>
>;

function ForgotPasswordContent() {
  const t = useTranslations("forgotPassword");
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = parseRole(searchParams.get("type"));
  const loginHref = `/login?${searchParams.toString()}`;
  const [otpDialogOpen, setOtpDialogOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [requestSession, setRequestSession] = useState<AuthSession | null>(
    null,
  );

  const form = useForm<ForgotPasswordForm>({
    resolver: zodResolver(createForgotPasswordSchema(t)),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    try {
      const session = await requestPasswordReset(role, data.email);
      setEmail(data.email);
      setRequestSession(session);
      setOtpDialogOpen(true);
    } catch (error) {
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  const handleResend = async () => {
    setRequestSession(await requestPasswordReset(role, email));
  };

  const handleVerify = async (otp: string) => {
    const verified = await verifyPasswordResetOtp(role, email, otp);
    savePasswordResetSession({
      role,
      email,
      userId: verified.user?.id ?? requestSession?.user?.id,
      token: verified.token ?? requestSession?.token ?? null,
    });
    router.push(`/update-password?${searchParams.toString()}`);
  };

  return (
    <div className="w-full">
      <OtpVerificationDialog
        open={otpDialogOpen}
        onOpenChange={setOtpDialogOpen}
        onVerify={handleVerify}
        onResend={handleResend}
        backHref={loginHref}
      />
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {t("title")}
          </h1>
          <p className="text-sm text-gray-600">{t("subtitle")}</p>
        </div>
        <Link
          href={loginHref}
          className="text-sm text-primary hover:text-purple-700 underline"
        >
          {t("backToLogin")}
        </Link>
      </div>

      <div className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t("email")}
                  </FormLabel>
                  <FormControl>
                    <Input {...field} type="email" autoComplete="email" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.formState.errors.root?.message && (
              <p role="alert" className="text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}

            <Button
              type="submit"
              className="w-full h-12 rounded-full font-medium mt-6"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? t("sendingOtp") : t("sendOtp")}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <ForgotPasswordContent />
    </Suspense>
  );
}
