import React, { useState } from "react";
import { FormSchema, FieldConfig } from "../../global/type";

interface DynamicInfoProps<T extends Record<string, any>> {
  schema: FormSchema<T>;
  data: Partial<T>;
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
  editLabel?: string;
  deleteLabel?: string;
  extraContent?: React.ReactNode; // Optional slot for custom read-only sections (e.g., billing units table)
}

export function DynamicInfo<T extends Record<string, any>>({
  schema,
  data,
  onEdit,
  onDelete,
  editLabel = "Edit",
  deleteLabel = "Delete",
  extraContent,
}: DynamicInfoProps<T>) {
  const [deleting, setDeleting] = useState(false);

  const formatDisplayValue = (
    value: any,
    config: FieldConfig,
  ): React.ReactNode => {
    if (value === undefined || value === null || value === "") {
      return <span className="text-[var(--colour-front-2)]">—</span>;
    }

    if (config.type === "boolean") {
      return (
        <span
          className={`inline-flex items-center rounded-full border border-[var(--colour-back-2)] px-2.5 py-0.5 text-[length:var(--t-3)] font-medium ${
            value
              ? "bg-[var(--colour-purple)]/15 text-[var(--colour-purple)]"
              : "bg-[var(--colour-back-2)]/30 text-[var(--colour-front-2)]"
          }`}
        >
          {value ? "Yes" : "No"}
        </span>
      );
    }

    if (
      (config.type === "select" || config.type === "search-select") &&
      config.options
    ) {
      const matched = config.options.find(
        (opt) => String(opt.value) === String(value),
      );
      return matched ? matched.label : `#${value}`;
    }
    if (config.type === "number" && typeof value === "number") {
      return config.decimal ? value.toFixed(2) : String(value);
    }

    return String(value);
  };

  const handleDeleteClick = async () => {
    if (!onDelete) return;
    setDeleting(true);
    try {
      await onDelete();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4 text-[var(--colour-front-1)]">
      {/* 12-column responsive grid matching DynamicForm layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {Object.entries(schema).map(([key, config]) => {
          if (!config) return null;

          const isFullWidth =
            config.type === "textarea" || config.inline === false;
          const colSpanClass = isFullWidth ? "md:col-span-12" : "md:col-span-6";

          return (
            <div
              key={key}
              className={`${colSpanClass} flex flex-col gap-1 rounded-md border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-3 py-2`}
            >
              <span className="text-[length:var(--t-3)] font-medium text-[var(--colour-front-2)]">
                {config.label}
              </span>
              <div
                className={`text-sm font-medium text-[var(--colour-front-1)] ${
                  config.type === "textarea" ? "whitespace-pre-wrap" : ""
                }`}
              >
                {formatDisplayValue(data[key], config)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom slot for read-only JSON arrays like Billing Units */}
      {extraContent}

      {/* Action Buttons: Edit & Delete */}
      {(onEdit || onDelete) && (
        <div className="flex justify-end gap-3 pt-2">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              disabled={deleting}
              className="cursor-pointer rounded-md bg-[var(--colour-purple)] px-5 py-2 text-sm font-medium text-[var(--colour-white)] transition hover:opacity-90 disabled:opacity-50"
            >
              {editLabel}
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={handleDeleteClick}
              disabled={deleting}
              className="cursor-pointer rounded-md bg-[var(--colour-red)] px-5 py-2 text-sm font-medium text-[var(--colour-white)] transition hover:opacity-90 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : deleteLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
