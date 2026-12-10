"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  isPhone,
  parseRole,
  register,
  resendRegistrationOtp,
  verifyRegistrationOtp,
} from "@/services/auth";
import { useAuthStore } from "@/store/authStore";
import { toast } from "@/store/toastStore";
import { OtpVerificationDialog } from "../components/OtpVerificationDialog";
import { SocialLoginButtons } from "./SocialLoginButtons";

// Zod schema for form validation
const createSignupSchema = (t: (key: string) => string) =>
  z
    .object({
      fullName: z.string().trim().min(1, t("validation.fullNameRequired")),
      email: z
        .string()
        .trim()
        .min(1, t("validation.emailRequired"))
        .email(t("validation.invalidEmail")),
      mobileNumber: z
        .string()
        .min(1, t("validation.phoneRequired"))
        .refine(isPhone, { message: t("validation.invalidPhone") }),
      password: z
        .string()
        .min(8, t("validation.passwordMinLength"))
        .regex(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
          t("validation.passwordComplexity"),
        ),
      confirmPassword: z
        .string()
        .min(1, t("validation.confirmPasswordRequired")),
      agreedToTerms: z.boolean().refine((val) => val === true, {
        message: t("validation.agreeToTerms"),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("validation.passwordMismatch"),
      path: ["confirmPassword"],
    });

type SignupForm = z.infer<ReturnType<typeof createSignupSchema>>;

export function SignupForm() {
  const t = useTranslations("signup");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpDialogOpen, setOtpDialogOpen] = useState(false);
  const [signupData, setSignupData] = useState<SignupForm | null>(null);
  const [registration, setRegistration] = useState<AuthSession | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);
  const role = parseRole(searchParams.get("type"));

  const signupSchema = createSignupSchema(t);

  const form = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      mobileNumber: "",
      password: "",
      confirmPassword: "",
      agreedToTerms: false,
    },
  });

  const onSubmit = async (data: SignupForm) => {
    try {
      const session = await register(role, data);
      setSignupData(data);
      setRegistration(session);
      setOtpDialogOpen(true);
    } catch (error) {
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  const goToNextStep = (isSignedIn: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (role === "user") {
      if (isSignedIn) {
        const category = searchParams.get("category") || "grocery";
        return router.push(`/users/${category}`);
      }
      return router.push(`/login?${params.toString()}`);
    }
    router.push(`/setup?${params.toString()}`);
  };

  const handleOtpVerify = async (otp: string) => {
    if (!signupData) return;
    const verified = await verifyRegistrationOtp(
      role,
      signupData.mobileNumber,
      otp,
    );
    const token = verified.token ?? registration?.token;
    if (token) {
      setSession({
        token,
        role,
        user: {
          ...registration?.user,
          ...verified.user,
          isRegistrationVerification: true,
        },
      });
    }
    toast(t("accountVerified"), {
      description: t("accountVerifiedDescription"),
    });
    goToNextStep(Boolean(token));
  };

  const registeredId = registration?.user?.id;
  const handleResendOtp =
    registeredId && signupData
      ? () => resendRegistrationOtp(role, registeredId, signupData.mobileNumber)
      : undefined;

  const handleLogin = () => {
    const params = new URLSearchParams(searchParams.toString());
    router.push(`/login?${params.toString()}`);
  };

  return (
    <div className="w-full">
      <OtpVerificationDialog
        open={otpDialogOpen}
        onOpenChange={setOtpDialogOpen}
        onVerify={handleOtpVerify}
        onResend={handleResendOtp}
        backHref={`/login?${searchParams.toString()}`}
      />
      <div className="flex flex-col md:flex-row justify-between  mb-2">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
        <p className="text-sm text-gray-600">
          {t("alreadyHaveAccount")}{" "}
          <Button variant="link" onClick={handleLogin} className="font-medium">
            {t("login")}
          </Button>
        </p>
      </div>

      <div className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name Input */}
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t("fullName")}
                  </FormLabel>
                  <FormControl>
                    <Input {...field} type="text" autoComplete="name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email Input */}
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

            {/* Phone Number Input */}
            <FormField
              control={form.control}
              name="mobileNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t("mobileNumber")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Password Input */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t("password")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showPassword ? "text" : "password"}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Confirm Password Input */}
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    {t("confirmPassword")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showConfirmPassword ? "text" : "password"}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Terms and Conditions */}
            <FormField
              control={form.control}
              name="agreedToTerms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-2 space-y-0 mt-1">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm text-gray-600 leading-relaxed">
                      {t("termsAgreement")}{" "}
                      <Link
                        href="/terms"
                        className="text-primary hover:underline"
                      >
                        {t("termsOfUse")}
                      </Link>{" "}
                      {t("and")}{" "}
                      <Link
                        href="/privacy-policy"
                        className="text-primary hover:underline"
                      >
                        {t("privacyPolicy")}
                      </Link>
                    </FormLabel>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            {form.formState.errors.root?.message && (
              <p role="alert" className="text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}

            {/* Create Account Button */}
            <Button
              type="submit"
              className="w-full h-12 rounded-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? t("creatingAccount")
                : t("createAccount")}
            </Button>
          </form>
        </Form>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-accent text-gray-500">
              {t("orDivider")}
            </span>
          </div>
        </div>

        {/* Social Login Buttons */}
        <SocialLoginButtons
          role={role}
          onSuccess={() => goToNextStep(true)}
          showLogos
        />
      </div>
    </div>
  );
}
