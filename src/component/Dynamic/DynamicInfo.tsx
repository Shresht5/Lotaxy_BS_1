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
      return <span className="text-gray-400">—</span>;
    }

    if (config.type === "boolean") {
      return (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
            value ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
          }`}
        >
          {value ? "Yes" : "No"}
        </span>
      );
    }

    if (config.type === "select" && config.options) {
      const matched = config.options.find(
        (opt) => String(opt.value) === String(value),
      );
      return matched ? matched.label : String(value);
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
    <div className="space-y-4">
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
              className={`${colSpanClass} flex flex-col gap-1 rounded-md border border-gray-200 bg-gray-50 px-3 py-2`}
            >
              <span className="text-xs font-medium text-gray-500">
                {config.label}
              </span>
              <div
                className={`text-sm font-medium text-gray-900 ${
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
              className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {editLabel}
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={handleDeleteClick}
              disabled={deleting}
              className="rounded-md bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : deleteLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
