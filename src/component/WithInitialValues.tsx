import { FormSchema } from "../global/type";

export function withInitialValues<T extends Record<string, any>>(
  schema: FormSchema<T>,
  initialData?: Partial<T> | null,
): FormSchema<T> {
  if (!initialData) return schema;

  const updatedSchema: FormSchema<T> = {};
  for (const key in schema) {
    const field = schema[key];
    if (!field) continue;

    const existingVal = initialData[key];
    updatedSchema[key] = {
      ...field,
      defaultValue:
        existingVal !== undefined && existingVal !== null
          ? // Convert booleans for string-based select fields if needed
            field.type === "select" && typeof existingVal === "boolean"
            ? String(existingVal)
            : existingVal
          : field.defaultValue,
    };
  }
  return updatedSchema;
}
