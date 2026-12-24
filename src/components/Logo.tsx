import badge from "@/assets/logo-badge.png";
import { cn } from "@/lib/utils";

/** The black disc with the infinity CC mark, plus the shop name. */
export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <img src={badge} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full ring-1 ring-white/25" />
      <span className={cn("truncate font-display text-xl font-semibold tracking-tight", compact && "sr-only")}>
        Chauhan<span className="hidden xl:inline"> Computers</span>
      </span>
    </span>
  );
}
