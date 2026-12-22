import { useId } from "react";
import { cn } from "@/lib/utils";

const controlClass =
  "mt-1.5 w-full rounded-md border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm dark:bg-input/30";

type Shared = { label: string; hint?: React.ReactNode; error?: string };
type Props = Shared &
  (
    | ({ as?: "input" } & React.ComponentProps<"input">)
    | ({ as: "textarea" } & React.ComponentProps<"textarea">)
    | ({ as: "select" } & React.ComponentProps<"select">)
  );

/** A labelled control with its hint and error read out together. */
export function FormField({ label, hint, error, ...props }: Props) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");
  const shared = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": described || undefined,
  };
  let control: React.ReactNode;
  if (props.as === "textarea") {
    const { as: _, className, ...rest } = props;
    control = (
      <textarea
        {...shared}
        {...rest}
        className={cn(controlClass, "py-2 leading-relaxed", className)}
      />
    );
  } else if (props.as === "select") {
    const { as: _, className, ...rest } = props;
    control = (
      <select
        {...shared}
        {...rest}
        className={cn(controlClass, "h-11 dark:bg-background", className)}
      />
    );
  } else {
    const { as: _, className, ...rest } = props;
    control = (
      <input
        {...shared}
        {...rest}
        className={cn(controlClass, "h-11", className)}
      />
    );
  }
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {control}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export function FieldError(props: { id?: string; children: React.ReactNode }) {
  return (
    <p id={props.id} className="mt-1.5 text-sm font-medium text-destructive">
      {props.children}
    </p>
  );
}

export function FormSection(props: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t py-10 lg:grid-cols-[14rem_1fr] lg:gap-12">
      <h2 className="font-display text-2xl font-medium">{props.title}</h2>
      <div className="max-w-2xl min-w-0 space-y-6">{props.children}</div>
    </section>
  );
}
