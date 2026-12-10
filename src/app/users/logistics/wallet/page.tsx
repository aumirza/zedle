"use client";
import { differenceInDays, format } from "date-fns";
import { ChevronDown, Settings2Icon } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import walletIcon from "@/assets/icons/wallet.png";
import { LoadMessage } from "@/components/LoadMessage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useAsyncData } from "@/hooks/useAsyncData";
import { cn } from "@/lib/utils";
import { getTransactions, getWalletBalance } from "@/services/account";

const PERIOD_DAYS = {
  all: Number.POSITIVE_INFINITY,
  daily: 1,
  weekly: 7,
  monthly: 30,
  yearly: 365,
};
type Period = keyof typeof PERIOD_DAYS;
const PERIODS = Object.keys(PERIOD_DAYS) as Period[];

const isWithin = (date: string | null, period: Period) =>
  period === "all" ||
  (date !== null &&
    differenceInDays(new Date(), new Date(date)) < PERIOD_DAYS[period]);

const formatAmount = (amount: number) =>
  `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function WalletPage() {
  const t = useTranslations("wallet");
  const tActions = useTranslations("actions");
  const balance = useAsyncData(getWalletBalance);
  const transactions = useAsyncData(getTransactions);
  const [filterValue, setFilterValue] = useState<Period>("all");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState("");
  // Redeem dialog state
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [redeemAmount, setRedeemAmount] = useState("");

  const visibleTransactions = transactions.data?.filter((transaction) =>
    isWithin(transaction.date, filterValue),
  );

  const handleTopUpNext = () => {
    // Handle top-up logic here
    console.log("Top up amount:", topUpAmount);
    setTopUpOpen(false);
    setTopUpAmount("");
  };

  const handleRedeemNext = () => {
    // Handle redeem logic here
    console.log("Redeem amount:", redeemAmount);
    setRedeemOpen(false);
    setRedeemAmount("");
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Wallet Balance Card */}
      <Card className="border-0 p-0 gap-0">
        <CardHeader className="pt-4">
          <CardTitle className="text-lg font-semibold">
            Wallet Balance
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="flex flex-col md:flex-row gap-5 items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src={walletIcon}
                alt="Wallet Icon"
                className="max-h-10 max-w-10"
                width={50}
                height={50}
              />
              {balance.isLoading && (
                <div className="h-9 w-40 rounded bg-muted animate-pulse" />
              )}
              {balance.hasError && (
                <p role="alert" className="text-sm text-muted-foreground">
                  {t("balanceError")}{" "}
                  <button
                    type="button"
                    onClick={balance.reload}
                    className="underline"
                  >
                    {tActions("retry")}
                  </button>
                </p>
              )}
              {balance.data !== null && (
                <>
                  <span className="text-xl md:text-3xl font-bold">
                    {formatAmount(balance.data)}
                  </span>
                  <span className="text-lg opacity-90">USD</span>
                </>
              )}
            </div>
            {/* Disabled until wallet payments are connected. */}
            <div className="flex gap-2">
              <Dialog open={topUpOpen} onOpenChange={setTopUpOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" disabled>
                    Top up
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader className="space-y-4">
                    <DialogTitle className="text-xl font-semibold text-left">
                      Enter Your Top up Amount
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label
                        htmlFor="topup-amount"
                        className="text-sm font-medium text-gray-700"
                      >
                        Enter your amount
                      </label>
                      <Input
                        id="topup-amount"
                        placeholder="Enter amount"
                        value={topUpAmount}
                        onChange={(e) => setTopUpAmount(e.target.value)}
                        className="h-12 text-base"
                      />
                    </div>
                    <Button
                      onClick={handleTopUpNext}
                      className="w-full h-12 font-medium"
                      disabled={!topUpAmount.trim()}
                    >
                      NEXT
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              {/* Redeem Dialog */}
              <Dialog open={redeemOpen} onOpenChange={setRedeemOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" disabled>
                    Redeem
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader className="space-y-4">
                    <DialogTitle className="text-xl font-semibold text-left">
                      Enter Your Redeem Amount
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6 mt-6">
                    <div className="space-y-2">
                      <label
                        htmlFor="redeem-amount"
                        className="text-sm font-medium text-gray-700"
                      >
                        Enter your amount
                      </label>
                      <Input
                        id="redeem-amount"
                        placeholder="Enter amount"
                        value={redeemAmount}
                        onChange={(e) => setRedeemAmount(e.target.value)}
                        className="h-12 text-base"
                      />
                    </div>
                    <Button
                      onClick={handleRedeemNext}
                      className="w-full h-12 font-medium"
                      disabled={!redeemAmount.trim()}
                    >
                      NEXT
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Breakdown */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">
              {t("transactionsTitle")}
            </CardTitle>
            <DropdownMenu
              open={filterMenuOpen}
              onOpenChange={setFilterMenuOpen}
            >
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2 h-12 bg-primary text-white hover:bg-primary/90 hover:text-white px-4 py-2 shadow-none border-none min-w-[140px] justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Settings2Icon className="w-4 h-4" />
                    Filter by
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 ml-2 transition-transform duration-200",
                      filterMenuOpen && "rotate-180",
                    )}
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-primary text-white p-0 min-w-[140px] border-0 shadow-lg rounded-lg origin-top animate-slideDown"
              >
                {PERIODS.map((option) => {
                  return (
                    <DropdownMenuItem
                      key={option}
                      onClick={() => setFilterValue(option)}
                      className={`px-4 py-2 cursor-pointer hover:bg-primary/80 transition-colors ${
                        filterValue === option
                          ? "bg-primary/80 font-semibold"
                          : ""
                      }`}
                    >
                      {t(`filterByOptions.${option}`)}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="">
          {/* Table Header */}
          <div className="bg-primary text-white px-3 md:px-6 py-4 rounded-md">
            <div className="grid grid-cols-3 md:grid-cols-4 gap-4 font-medium">
              <div>Transactions</div>
              <div>Date</div>
              <div className="hidden md:block">Time</div>
              <div className="text-right">Amount</div>
            </div>
          </div>

          {/* Transaction Rows */}
          <div className="divide-y divide-gray-200">
            {transactions.isLoading && (
              <div className="h-64 rounded bg-muted animate-pulse" />
            )}
            {transactions.hasError && (
              <LoadMessage
                message={t("transactionsError")}
                onRetry={transactions.reload}
              />
            )}
            {visibleTransactions?.length === 0 && (
              <LoadMessage message={t("transactionsEmpty")} />
            )}
            {visibleTransactions?.map((transaction, index) => (
              <div
                key={transaction.id}
                className={cn(
                  "px-3 md:px-6 py-4 hover:bg-gray-50 transition-colors",
                  index % 2 === 1 && "bg-gray-50/50",
                )}
              >
                <div className="grid grid-cols-3 md:grid-cols-4 gap-4 items-center">
                  <div className="min-w-0 break-words">
                    <p className="font-medium text-gray-900">
                      {transaction.type}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {[transaction.paymentMode, transaction.status]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <div className="text-gray-600">
                    {transaction.date
                      ? format(new Date(transaction.date), "d MMM yyyy")
                      : "-"}
                  </div>
                  <div className="hidden md:block text-gray-600">
                    {transaction.date
                      ? format(new Date(transaction.date), "h:mm a")
                      : "-"}
                  </div>
                  {/* The API does not say whether money came in or went out. */}
                  <div className="text-right font-semibold">
                    {formatAmount(transaction.amount)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
