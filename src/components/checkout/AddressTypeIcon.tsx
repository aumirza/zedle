import { Briefcase, Home, MapPin } from "lucide-react";
import type { AddressType } from "@/services/account";

const ICONS = { home: Home, work: Briefcase, other: MapPin };

export function AddressTypeIcon({
  type,
  className,
}: {
  type: AddressType;
  className?: string;
}) {
  const Icon = ICONS[type];
  return <Icon className={className} />;
}
