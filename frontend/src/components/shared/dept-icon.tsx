import {
  Zap,
  Droplets,
  Trash2,
  Construction,
  CircleHelp,
  type LucideIcon,
} from "lucide-react";
import type { DepartmentSlug } from "@/types";

const MAP: Partial<Record<DepartmentSlug, LucideIcon>> = {
  electricity: Zap,
  water: Droplets,
  sanitation: Trash2,
  roads: Construction,
};

export function DeptIcon({
  slug,
  className,
}: {
  slug: DepartmentSlug | string;
  className?: string;
}) {
  console.log("DeptIcon slug:", slug);

  const Icon = MAP[slug as DepartmentSlug] ?? CircleHelp;

  return <Icon className={className} aria-hidden />;
}