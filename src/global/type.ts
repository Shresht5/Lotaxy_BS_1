export interface ScreenGroup {
  name: string;
  subScreens: string[];
}
export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "date"
  | "datetime-local"
  | "boolean";

export interface FieldConfig {
  label: string;
  type: FieldType;
  inline?: boolean; // true = half/third width in a row; false = full width
  decimal?: boolean; // For numbers: true = step="0.01" (parseFloat), false = step="1" (parseInt)
  required?: boolean;
  placeholder?: string;
  defaultValue?: any;
  options?: { label: string; value: string | number }[]; // For 'select'
  rows?: number; // For 'textarea'
}

export type FormSchema<T> = {
  [K in keyof T]?: FieldConfig;
};
