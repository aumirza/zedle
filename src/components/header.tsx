"use client";
import { LogOutIcon, MenuIcon, UserIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import logo from "@/assets/images/logo-horizontal.png";
import { LanguageSelector } from "@/components/LanguageSelector";
import { NotificationBell } from "@/components/NotificationBell";
import { type NavigationItem, NavMenu } from "@/components/nav-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuthStore } from "@/store/authStore";
import SubHeader from "./SubHeader";

interface HeaderProps {
  chipMenuStyle?: boolean;
  navigation?: NavigationItem[];
  showAuthButtons?: boolean;
  centeredNavigation?: boolean;
  showLanguageSelector?: boolean;
}

export default function Header({
  chipMenuStyle,
  navigation,
  showAuthButtons = true,
  centeredNavigation = false,
  showLanguageSelector = false,
}: HeaderProps) {
  const t = useTranslations("header");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);
  const logout = useAuthStore((state) => state.logout);
  // The session lives in localStorage, so render the signed-out state until
  // mounted to match the server render.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isLoggedIn = mounted && Boolean(token);
  const displayName = user?.fullName?.split(" ")[0] || t("Account");

  const handleLinkClick = () => {
    setIsSheetOpen(false);
  };

  const handleLogout = () => {
    setIsSheetOpen(false);
    logout();
    router.replace("/");
    router.refresh();
  };

  const nameClassName =
    "flex items-center justify-center gap-2 text-sm font-medium text-gray-700";
  const nameContent = (
    <>
      <UserIcon className="size-4" />
      {displayName}
    </>
  );
  // Only customers have an account page.
  const accountName =
    role === "user" ? (
      <Link
        href="/users/account"
        onClick={handleLinkClick}
        className={`${nameClassName} hover:text-primary`}
      >
        {nameContent}
      </Link>
    ) : (
      <span className={nameClassName}>{nameContent}</span>
    );

  return (
    <>
      <SubHeader />
      <header className="w-full bg-accent shadow border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-5">
            {/* Logo */}
            <div className={centeredNavigation ? "flex-none" : "flex-1"}>
              <Link href="/" className="">
                <Image src={logo} alt="Zedle" className="h-8 w-auto" />
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-4">
              <NavMenu navigationItems={navigation} chipStyle={chipMenuStyle} />
              {showLanguageSelector && <LanguageSelector className="ml-2" />}
            </div>

            {/* Desktop Auth Buttons */}
            {showAuthButtons && isLoggedIn && (
              <div className="hidden md:flex items-center space-x-4">
                {role === "user" && <NotificationBell />}
                {accountName}
                <Button className="rounded-full" onClick={handleLogout}>
                  <LogOutIcon className="size-4" />
                  {t("LogOut")}
                </Button>
              </div>
            )}
            {showAuthButtons && !isLoggedIn && (
              <div className="hidden md:flex items-center space-x-4">
                <Link href="/choose?tab=login">
                  <Button className="rounded-full">{t("LogIn")}</Button>
                </Link>
                <Link href="/choose?tab=signup">
                  <Button className="rounded-full">{t("SignUp")}</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label={t("Menu")}
                >
                  <MenuIcon className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="md:hidden p-6 pt-8">
                <SheetTitle className="sr-only">Sidebar</SheetTitle>
                <div className="flex flex-col gap-6">
                  <NavMenu
                    navigationItems={navigation}
                    chipStyle={chipMenuStyle}
                    vertical
                    onLinkClick={handleLinkClick}
                  />
                  {showLanguageSelector && (
                    <div className="flex justify-center">
                      <LanguageSelector />
                    </div>
                  )}

                  {showAuthButtons && isLoggedIn && (
                    <div className="flex flex-col gap-3 mt-4">
                      {role === "user" && (
                        <NotificationBell onClick={handleLinkClick} />
                      )}
                      {accountName}
                      <Button
                        className="rounded-full w-full"
                        onClick={handleLogout}
                      >
                        <LogOutIcon className="size-4" />
                        {t("LogOut")}
                      </Button>
                    </div>
                  )}
                  {showAuthButtons && !isLoggedIn && (
                    <div className="flex flex-col gap-3 mt-4">
                      <Link href="/choose?tab=login" onClick={handleLinkClick}>
                        <Button className="rounded-full w-full">
                          {t("LogIn")}
                        </Button>
                      </Link>
                      <Link href="/choose?tab=signup" onClick={handleLinkClick}>
                        <Button className="rounded-full w-full">
                          {t("SignUp")}
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
