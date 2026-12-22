"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Destination } from "@/types/destination";
import { FieldError, FormField } from "./form-parts";

type Source = Destination["sources"][number];

export function SourcesField(props: { initial?: Source[]; error?: string }) {
  const [rows, setRows] = useState(() =>
    (props.initial ?? [{ label: "", url: "" }]).map((source, id) => ({
      id,
      ...source,
    })),
  );
  const nextId = Math.max(-1, ...rows.map(({ id }) => id)) + 1;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Where the coordinates, height and facts come from. Visitors see these.
      </p>
      {rows.map(({ id, label, url }, index) => (
        <div
          key={id}
          className="grid items-end gap-3 sm:grid-cols-[1fr_1.5fr_auto]"
        >
          <FormField
            label={`Source ${index + 1} name`}
            name="sourceLabel"
            defaultValue={label}
            aria-invalid={props.error ? true : undefined}
          />
          <FormField
            label={`Source ${index + 1} link`}
            name="sourceUrl"
            type="url"
            defaultValue={url}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={`Remove source ${index + 1}`}
            onClick={() => setRows(rows.filter((row) => row.id !== id))}
          >
            <X aria-hidden />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        className="shadow-none"
        onClick={() => setRows([...rows, { id: nextId, label: "", url: "" }])}
      >
        <Plus aria-hidden />
        Add a source
      </Button>
      {props.error && <FieldError>{props.error}</FieldError>}
    </div>
  );
}
