import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { getErrorMessage } from "@/lib/api";
import { OtpInput } from "./OtpInput";

interface OtpVerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Verifies the OTP; throw to keep the dialog open and show the error. */
  onVerify: (otp: string) => Promise<void> | void;
  /** Sends a new OTP. The resend button is disabled when omitted. */
  onResend?: () => Promise<void>;
  backHref?: string;
}

export function OtpVerificationDialog({
  open,
  onOpenChange,
  onVerify,
  onResend,
  backHref = "/login",
}: OtpVerificationDialogProps) {
  const t = useTranslations("otpVerification");
  const [resendLoading, setResendLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resendNotice, setResendNotice] = useState(false);

  // Dynamic OTP length
  const otpLength = 6; // Change this value to adjust OTP length

  // Use translation for zod error message with dynamic length
  const otpSchema = z.object({
    otp: z
      .string()
      .length(otpLength, { message: t("otpInvalid", { length: otpLength }) }),
  });

  type OtpForm = z.infer<typeof otpSchema>;

  const form = useForm<OtpForm>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
    mode: "onChange",
  });

  const { reset } = form;
  useEffect(() => {
    if (open) {
      reset({ otp: "" });
      setResendNotice(false);
    }
  }, [open, reset]);

  const handleResend = async () => {
    if (!onResend) return;
    setResendLoading(true);
    setResendNotice(false);
    form.clearErrors("otp");
    try {
      await onResend();
      setResendNotice(true);
    } catch (error) {
      form.setError("otp", { message: getErrorMessage(error) });
    } finally {
      setResendLoading(false);
    }
  };

  const onSubmit = async (data: OtpForm) => {
    setVerifyLoading(true);
    try {
      await onVerify(data.otp);
      onOpenChange(false);
    } catch (error) {
      form.setError("otp", { message: getErrorMessage(error) });
    } finally {
      setVerifyLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-0 overflow-hidden">
        <div className="bg-background p-8 rounded-2xl">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-bold text-foreground">
              {t("title")}
            </DialogTitle>
            <div className="flex justify-end">
              <Link
                href={backHref}
                className="text-sm text-primary underline flex items-center gap-1"
              >
                <ArrowLeft className="size-4" />
                {t("backToLogin")}
              </Link>
            </div>
            <p className="text-muted-foreground text-sm mt-2">
              {t("subtitle", { length: otpLength })}
            </p>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium text-foreground mb-2">
                      {t("enterOtp")}
                    </FormLabel>
                    <FormControl>
                      <OtpInput length={otpLength} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full border-primary text-primary px-6"
                  onClick={handleResend}
                  disabled={!onResend || resendLoading}
                >
                  <RefreshCw className="size-4 mr-2" />
                  {resendLoading ? t("resending") : t("resendOtp")}
                </Button>
                {resendNotice && (
                  <p className="text-sm text-muted-foreground">
                    {t("otpResent")}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full h-12 rounded-full bg-primary text-white text-lg font-semibold mt-6"
                disabled={!form.formState.isValid || verifyLoading}
              >
                {verifyLoading ? t("verifying") : t("verifyOtp")}
              </Button>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
