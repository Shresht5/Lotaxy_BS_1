import React, { useState } from "react";
import { FormSchema, FieldConfig } from "../../global/type";

interface DynamicFormProps<T extends Record<string, any>> {
  schema: FormSchema<T>;
  initialValues?: Partial<T>;
  onSubmit: (data: T) => Promise<void> | void;
  submitLabel?: string;
  extraContent?: React.ReactNode; // Optional slot for custom JSON builders (e.g., billing units)
}

export function DynamicForm<T extends Record<string, any>>({
  schema,
  initialValues = {},
  onSubmit,
  submitLabel = "Save",
  extraContent,
}: DynamicFormProps<T>) {
  // Initialize form state from initialValues or schema defaultValues
  const [formData, setFormData] = useState<Record<string, any>>(() => {
    const defaults: Record<string, any> = {};
    for (const [key, config] of Object.entries(schema)) {
      if (!config) continue;
      defaults[key] =
        initialValues[key] !== undefined
          ? initialValues[key]
          : config.defaultValue !== undefined
            ? config.defaultValue
            : config.type === "boolean"
              ? false
              : "";
    }
    return defaults;
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (key: string, value: any, config: FieldConfig) => {
    let parsedValue = value;

    if (config.type === "number") {
      if (value === "") {
        parsedValue = undefined;
      } else {
        parsedValue = config.decimal ? parseFloat(value) : parseInt(value, 10);
      }
    }

    setFormData((prev) => ({ ...prev, [key]: parsedValue }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData as T);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4">
      {/* 12-column responsive grid: inline fields take 6 cols (2 per row), full-width take 12 cols */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {Object.entries(schema).map(([key, config]) => {
          if (!config) return null;

          // Textarea or inline: false automatically spans full width (12 cols)
          const isFullWidth =
            config.type === "textarea" || config.inline === false;
          const colSpanClass = isFullWidth ? "md:col-span-12" : "md:col-span-6";

          const baseInputClass =
            "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none";

          return (
            <div key={key} className={`${colSpanClass} flex flex-col gap-1`}>
              {config.type !== "boolean" && (
                <label className="text-xs font-medium text-gray-700">
                  {config.label}
                  {config.required && (
                    <span className="text-red-500 ml-0.5">*</span>
                  )}
                </label>
              )}

              {config.type === "textarea" ? (
                <textarea
                  rows={config.rows ?? 3}
                  required={config.required}
                  placeholder={config.placeholder}
                  value={formData[key] ?? ""}
                  onChange={(e) => handleChange(key, e.target.value, config)}
                  className={baseInputClass}
                />
              ) : config.type === "select" ? (
                <select
                  required={config.required}
                  value={formData[key] ?? ""}
                  onChange={(e) => handleChange(key, e.target.value, config)}
                  className={baseInputClass}
                >
                  <option value="">Select {config.label}</option>
                  {config.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : config.type === "boolean" ? (
                <label className="flex items-center gap-2 pt-2 cursor-pointer text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={Boolean(formData[key])}
                    onChange={(e) =>
                      handleChange(key, e.target.checked, config)
                    }
                    className="h-4 w-4 rounded border-gray-300 text-blue-600"
                  />
                  {config.label}
                </label>
              ) : (
                <input
                  type={config.type}
                  step={
                    config.type === "number"
                      ? config.decimal
                        ? "0.01"
                        : "1"
                      : undefined
                  }
                  required={config.required}
                  placeholder={config.placeholder}
                  value={formData[key] ?? ""}
                  onChange={(e) => handleChange(key, e.target.value, config)}
                  className={baseInputClass}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Custom slot for JSON arrays like Billing Units */}
      {extraContent}

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
