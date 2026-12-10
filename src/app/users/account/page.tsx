import { useTranslations } from "next-intl";
import { AddressBook } from "./components/AddressBook";
import { ChangePasswordForm } from "./components/ChangePasswordForm";
import { ProfileCard } from "./components/ProfileCard";
import { ReferralCard } from "./components/ReferralCard";
import { SupportForm } from "./components/SupportForm";

export default function AccountPage() {
  const t = useTranslations("account");

  return (
    <div className="max-w-3xl mx-auto p-5 md:p-8 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
      <ProfileCard />
      <AddressBook />
      <ReferralCard />
      <SupportForm />
      <ChangePasswordForm />
    </div>
  );
}
