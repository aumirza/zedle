"use client";

import { UserIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuthStore } from "@/store/authStore";

export default function UserInfo() {
  const user = useAuthStore((state) => state.user);
  // The session lives in localStorage, which the server render cannot see.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <Card className="rounded-none shadow-none gap-0">
      <CardHeader className="relative">
        <div className="absolute size-12 bg-black -left-10 top-0 flex items-center justify-center">
          <UserIcon className="size-6 text-white" />
        </div>
      </CardHeader>
      <CardContent className="">
        <h3 className="font-semibold text-lg">Logged in</h3>
        <p className="text-accent-foreground min-h-6">
          {mounted &&
            [user?.fullName, user?.mobileNumber].filter(Boolean).join(" | ")}
        </p>
      </CardContent>
    </Card>
  );
}
