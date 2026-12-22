"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDeferredValue, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { searchEntries, type SearchEntry } from "@/lib/search";
import { cn } from "@/lib/utils";

type Props = { index: SearchEntry[]; className?: string };

/**
 * Combobox over the public index. It is also a plain GET form, so a search
 * still reaches the listing page before hydration or without JavaScript.
 */
export function DestinationSearch({ index, className }: Props) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const results = searchEntries(index, useDeferredValue(query));
  const expanded = open && query.trim().length > 0;

  function go(entry: SearchEntry) {
    setOpen(false);
    router.push(entry.href);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (!expanded || results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (current + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => (current <= 0 ? results.length : current) - 1);
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      go(results[active]);
    }
  }

  return (
    <form
      action="/destinations"
      role="search"
      className={cn("relative", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const q = query.trim();
        router.push(
          q ? `/destinations?q=${encodeURIComponent(q)}` : "/destinations",
        );
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="flex h-14 items-center rounded-lg border bg-card pr-2 pl-4 text-card-foreground focus-within:ring-2 focus-within:ring-highlight">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          name="q"
          type="text"
          value={query}
          maxLength={80}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-label="Search places, districts and provinces"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            expanded && active >= 0 ? `${listId}-${active}` : undefined
          }
          placeholder="Search a lake, trail or district"
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground"
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
          >
            <X aria-hidden />
          </Button>
        )}
        <Button type="submit" size="lg" className="ml-1">
          Search
        </Button>
      </div>

      <div
        hidden={!expanded}
        className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-lg"
      >
        <ul id={listId} role="listbox" aria-label="Suggestions">
          {results.map((entry, position) => (
            <li
              key={entry.id}
              id={`${listId}-${position}`}
              role="option"
              aria-selected={position === active}
              onPointerDown={(event) => event.preventDefault()}
              onPointerMove={() => setActive(position)}
              onClick={() => go(entry)}
              className="flex cursor-pointer items-baseline justify-between gap-4 rounded-md px-3 py-2.5 text-sm aria-selected:bg-accent aria-selected:text-accent-foreground"
            >
              <span className="font-medium">{entry.label}</span>
              <span className="truncate text-xs text-muted-foreground">
                {entry.detail ?? entry.group}
              </span>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <p
            role="status"
            className="px-3 py-2.5 text-sm text-muted-foreground"
          >
            No place matches “{query.trim()}”. Try a district or province name.
          </p>
        )}
      </div>
    </form>
  );
}
