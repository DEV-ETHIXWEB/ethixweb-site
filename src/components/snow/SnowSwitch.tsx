import { Snowflake } from "lucide-react";
import { isFalling, setSnowWanted, useSnow } from "@/lib/snow/store";
import { cn } from "@/lib/utils";

/** "Snow" on/off, remembered between visits. Shown only while there is snow to
 * switch: not out of season and not on the exam pages. On a device set to
 * reduce motion it starts off, and turning it on is what makes snow fall. */
export function SnowSwitch({ className }: { className?: string }) {
  const available = useSnow((s) => s.season && !s.quiet);
  const on = useSnow(isFalling);
  if (!available) return null;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setSnowWanted(!on)}
      className={cn(
        "group inline-flex h-11 items-center gap-2.5 rounded-lg text-sm text-foreground/80 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        className,
      )}
    >
      <Snowflake className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      Snow
      <span
        aria-hidden="true"
        className={cn(
          "relative h-5 w-9 rounded-full transition-colors duration-200",
          on ? "bg-primary" : "bg-foreground/20",
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200",
            on && "translate-x-4",
          )}
        />
      </span>
    </button>
  );
}
