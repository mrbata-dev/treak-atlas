import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  title: string;
  intro?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

export function Section({ id, title, intro, className, children }: Props) {
  return (
    <section id={id} className={cn("py-16 lg:py-24", className)}>
      <div className="shell">
        <div className="mb-10 max-w-3xl lg:mb-12">
          <h2 className="font-display text-4xl leading-[1.05] font-semibold tracking-[-0.015em] lg:text-5xl">
            {title}
          </h2>
          {intro && (
            <p className="mt-3 max-w-[65ch] text-lg leading-relaxed text-muted-foreground">
              {intro}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
