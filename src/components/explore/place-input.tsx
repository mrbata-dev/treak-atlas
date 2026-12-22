"use client";

import { LoaderCircle, LocateFixed, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { usePlaceSearch } from "@/hooks/use-place-search";
import type { Place } from "@/types/directions";

type Props = {
  label: string;
  placeholder: string;
  value: Place | null;
  onChange: (place: Place | null) => void;
  onUseLocation: () => void;
};

/** Typing edits a draft; the chosen place changes only on a selection. */
export function PlaceInput({
  label,
  placeholder,
  value,
  onChange,
  onUseLocation,
}: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const editing = draft !== null;
  const search = usePlaceSearch(draft ?? "", editing);
  const options = search.places;

  function choose(place: Place) {
    onChange(place);
    close();
  }

  function close() {
    setDraft(null);
    setActive(-1);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") return close();
    if (options.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (current + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => (current <= 0 ? options.length : current) - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(options[active] ?? options[0]);
    }
  }

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <div className="flex h-11 items-center rounded-md border border-input bg-card pr-1 focus-within:ring-2 focus-within:ring-ring">
        <label
          htmlFor={id}
          className="w-14 shrink-0 pl-3 text-sm font-medium text-muted-foreground"
        >
          {label}
        </label>
        <input
          ref={inputRef}
          id={id}
          type="text"
          name={label.toLowerCase()}
          role="combobox"
          aria-expanded={editing}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          autoComplete="off"
          maxLength={80}
          placeholder={placeholder}
          value={draft ?? value?.name ?? ""}
          onFocus={(event) => {
            setDraft(value?.name ?? "");
            event.target.select();
          }}
          onChange={(event) => {
            setDraft(event.target.value);
            setActive(-1);
          }}
          onKeyDown={handleKeyDown}
          className="h-full min-w-0 flex-1 truncate bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
        />
        {search.isLoading && (
          <LoaderCircle
            className="mr-2 size-4 animate-spin text-muted-foreground"
            aria-hidden
          />
        )}
        {(value || draft) && (
          <button
            type="button"
            aria-label={`Clear ${label.toLowerCase()}`}
            onClick={() => {
              onChange(null);
              setDraft("");
              inputRef.current?.focus();
            }}
            className="grid size-9 shrink-0 place-items-center rounded-sm hover:bg-accent"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      {editing && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-lg">
          <button
            type="button"
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => {
              onUseLocation();
              close();
            }}
            className="flex w-full items-center gap-2 rounded-sm px-3 py-2.5 text-left text-sm font-medium hover:bg-accent"
          >
            <LocateFixed className="size-4 text-primary" aria-hidden />
            Use my location
          </button>
          <ul id={`${id}-list`} role="listbox" aria-label="Matching places">
            {options.map((place, position) => (
              <li
                key={`${place.latitude},${place.longitude},${place.name}`}
                id={`${id}-${position}`}
                role="option"
                aria-selected={position === active}
                onPointerDown={(event) => event.preventDefault()}
                onPointerMove={() => setActive(position)}
                onClick={() => choose(place)}
                className="cursor-pointer rounded-sm px-3 py-2 text-sm aria-selected:bg-accent"
              >
                <span className="block font-medium">{place.name}</span>
                {place.detail && (
                  <span className="block truncate text-xs text-muted-foreground">
                    {place.detail}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p role="status" className="px-3 text-xs text-muted-foreground">
            {search.active && !search.isLoading && (
              <span className="block py-2">
                {search.failed
                  ? "Search is limited right now. You can also click the map."
                  : options.length === 0 &&
                    "No place found in Nepal. Try another spelling, or click the map."}
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
