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
  | "boolean"
  | "search-select";

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface FieldConfig {
  label: string;
  type: FieldType;
  inline?: boolean; // true = half/third width in a row; false = full width
  decimal?: boolean; // For numbers: true = step="0.01" (parseFloat), false = step="1" (parseInt)
  required?: boolean;
  placeholder?: string;
  defaultValue?: any;
  options?: SelectOption[]; // For 'select' and 'search-select'
  rows?: number; // For 'textarea'
  onSearch?: (query: string) => Promise<SelectOption[]>;
}

export type FormSchema<T> = {
  [K in keyof T]?: FieldConfig;
};
