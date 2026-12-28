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
  description = "Loads only the selected Anek script font.",
}: LanguagePickerSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetTitle>Language</SheetTitle>
        <SheetDescription>{description}</SheetDescription>

        <ul className="mt-4 divide-y divide-rule border-y border-rule">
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
                    "ui-transition flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-2 py-2.5 text-left",
                    active ? "bg-action-soft text-fg" : "hover:bg-surface",
                  )}
                >
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "text-base leading-snug",
                        active ? "font-semibold text-fg" : "font-medium text-fg",
                      )}
                    >
                      {lang.nativeName}
                    </p>
                    <p className="text-xs text-fg-muted">{lang.englishName}</p>
                  </div>
                  {active && (
                    <Check
                      className="h-4.5 w-4.5 shrink-0 text-action-text"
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
