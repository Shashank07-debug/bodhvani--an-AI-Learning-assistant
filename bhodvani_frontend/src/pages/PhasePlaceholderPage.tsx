import { Link } from "react-router-dom";
import { StarGlyph } from "@/components/sky/StarGlyph";
import { Button } from "@/components/ui/button";

interface PhasePlaceholderPageProps {
  title: string;
  phase: string;
  description: string;
}

export function PhasePlaceholderPage({
  title,
  phase,
  description,
}: PhasePlaceholderPageProps) {
  return (
    <section className="sky-card mx-auto flex max-w-xl flex-col items-start gap-4 rounded-3xl p-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated">
        <StarGlyph state="unlit" size={26} />
      </div>
      <div>
        <p className="text-xs text-fg-muted">{phase}</p>
        <h1 className="font-display mt-1 text-3xl font-bold text-fg">{title}</h1>
        <p className="mt-2 text-base text-fg-muted">{description}</p>
      </div>
      <Button asChild variant="secondary" className="mt-2">
        <Link to="/">Back to style preview</Link>
      </Button>
    </section>
  );
}
