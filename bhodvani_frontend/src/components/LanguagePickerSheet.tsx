import { Check } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { cn } from "@/lib/utils";

interface LanguagePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: LanguageCode;
  onSelect: (code: LanguageCode) => void;
  description?: string;
}

export function LanguagePickerSheet({
  open,
  onOpenChange,
  value,
  onSelect,
  description = "Choose a language for questions, prompts, and voice.",
}: LanguagePickerSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetTitle className="arena-display text-lg">Language</SheetTitle>
        <SheetDescription>{description}</SheetDescription>

        <ul className="mt-4 divide-y divide-[var(--g-border)] border-y border-[var(--g-border)]">
          {LANGUAGES.map((lang) => {
            const active = lang.code === value;
            return (
              <li key={lang.code}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(lang.code);
                    onOpenChange(false);
                  }}
                  className={cn(
                    "ui-transition flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-2.5 py-2.5 text-left",
                    active
                      ? "border-l-[3px] border-[var(--g-yellow)] bg-[var(--g-surface-muted)] text-[var(--g-ink)]"
                      : "border-l-[3px] border-transparent hover:bg-[var(--g-surface-muted)]",
                  )}
                >
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "text-base leading-snug text-[var(--g-ink)]",
                        active ? "font-extrabold" : "font-semibold",
                      )}
                    >
                      {lang.nativeName}
                    </p>
                    <p className="text-xs text-[var(--g-ink-muted)]">{lang.englishName}</p>
                  </div>
                  {active && (
                    <Check
                      className="h-4.5 w-4.5 shrink-0 text-[var(--g-blue-text)]"
                      strokeWidth={2.75}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
