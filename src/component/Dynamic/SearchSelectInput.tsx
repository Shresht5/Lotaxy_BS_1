import React, { useEffect, useRef, useState } from "react";
import { FormSchema, FieldConfig, SelectOption } from "../../global/type";

export function SearchSelectInput({
  value,
  config,
  onChange,
  baseInputClass,
}: {
  value: string | number | undefined;
  config: FieldConfig;
  onChange: (val: string | number | undefined) => void;
  baseInputClass: string;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SelectOption[]>(config.options ?? []);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync display label when initial value is present
  useEffect(() => {
    if (value === undefined || value === null || value === "") {
      setQuery("");
      return;
    }
    const found = (config.options ?? results).find(
      (opt) => String(opt.value) === String(value),
    );
    if (found) setQuery(found.label);
  }, [value, config.options]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Run live search whenever dropdown opens or query changes
  useEffect(() => {
    if (!open || !config.onSearch) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const matches = await config.onSearch!(query);
        if (!cancelled) setResults(matches);
      } catch (err) {
        console.error("SearchSelect error:", err);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open, config.onSearch]);

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <input
          type="text"
          autoComplete="off"
          required={config.required}
          placeholder={config.placeholder ?? `Search ${config.label}...`}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            const text = e.target.value;
            setQuery(text);
            setOpen(true);
            if (text === "") onChange(undefined);
          }}
          className={`${baseInputClass} pr-8`}
        />

        {value !== undefined && value !== null && value !== "" && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              onChange(undefined);
              setOpen(true);
            }}
            aria-label="Clear selection"
            className="absolute right-2 cursor-pointer text-xs text-[var(--colour-front-2)] hover:text-[var(--colour-red)]"
          >
            ✕
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-[999] mt-1 max-h-48 overflow-y-auto rounded-md border border-[var(--colour-purple)] bg-[var(--colour-back-1)] shadow-xl">
          {searching ? (
            <div className="px-3 py-2 text-xs text-[var(--colour-front-2)]">
              Searching...
            </div>
          ) : results.length === 0 ? (
            <div className="px-3 py-2 text-xs text-[var(--colour-front-2)]">
              No matching records found.
            </div>
          ) : (
            results.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setQuery(opt.label);
                  setOpen(false);
                }}
                className="block w-full cursor-pointer border-b border-[var(--colour-back-2)]/50 px-3 py-2 text-left text-xs text-[var(--colour-front-1)] last:border-b-0 hover:bg-[var(--colour-purple)]/20"
              >
                {opt.label}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
