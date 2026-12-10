import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface LoadMessageProps {
  message: string;
  onRetry?: () => void;
}

/** Empty or error state for a section that loads its own data. */
export function LoadMessage({ message, onRetry }: LoadMessageProps) {
  const t = useTranslations("actions");
  return (
    <div
      role={onRetry ? "alert" : "status"}
      className="flex flex-col items-center gap-4 py-12 text-center text-muted-foreground"
    >
      <p>{message}</p>
      {onRetry && (
        <Button variant="outline" className="rounded-full" onClick={onRetry}>
          {t("retry")}
        </Button>
      )}
    </div>
  );
}
