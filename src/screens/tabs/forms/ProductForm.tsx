import { useMemo } from "react";
import { DynamicForm } from "../../../component/Dynamic/DynamicForm";
import { DynamicInfo } from "../../../component/Dynamic/DynamicInfo";
import { withInitialValues } from "../../../component/WithInitialValues";
import { FormSchema } from "../../../global/type";
import { Product } from "../../../global/type/sql";
import { insertProduct } from "../../../utils/sql/insert";
import { updateProduct } from "../../../utils/sql/update";
import { deleteProduct } from "../../../utils/sql/delete";

type ProductFormValues = Omit<
  Product,
  "product_id" | "created_at" | "updated_at"
>;

export const productFormSchema: FormSchema<ProductFormValues> = {
  product_name: {
    label: "Product Name",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., Wireless Mouse",
  },
  sku: {
    label: "SKU",
    type: "text",
    inline: true,
    required: true,
    placeholder: "e.g., PRO-000112",
  },
  barcode: {
    label: "Barcode",
    type: "text",
    inline: true,
    placeholder: "Scan or enter barcode",
  },
  category_id: {
    label: "Category ID",
    type: "number",
    inline: true,
    decimal: false,
    placeholder: "Enter Category ID",
  },
  hsn_sac_code: {
    label: "HSN / SAC Code",
    type: "text",
    inline: true,
    placeholder: "e.g., 8471",
  },
  tax_rate: {
    label: "Tax Rate (%)",
    type: "select",
    inline: true,
    required: true,
    defaultValue: 18,
    options: [
      { label: "0% (Exempt)", value: 0 },
      { label: "5% GST", value: 5 },
      { label: "12% GST", value: 12 },
      { label: "18% GST", value: 18 },
      { label: "28% GST", value: 28 },
    ],
  },
  cost_price: {
    label: "Cost Price",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  selling_price: {
    label: "Selling Price",
    type: "number",
    inline: true,
    decimal: true,
    required: true,
    defaultValue: 0,
  },
  stocks: {
    label: "Opening Stock",
    type: "number",
    inline: true,
    decimal: false,
    required: true,
    defaultValue: 0,
  },
  reorder_level: {
    label: "Reorder Level",
    type: "number",
    inline: true,
    decimal: false,
    required: true,
    defaultValue: 10,
  },
  status: {
    label: "Status",
    type: "select",
    inline: true,
    required: true,
    defaultValue: "Active",
    options: [
      { label: "Active", value: "Active" },
      { label: "Inactive", value: "Inactive" },
      { label: "Discontinued", value: "Discontinued" },
    ],
  },
  description: {
    label: "Description",
    type: "textarea",
    inline: false,
    rows: 2,
    placeholder: "Add product specifications or notes...",
  },
};

export function ProductForm({
  initialData,
  onSaved,
}: {
  initialData?: Product | null;
  onSaved: () => void;
}) {
  const isEditMode = Boolean(initialData?.product_id);

  const schema = useMemo(
    () => withInitialValues(productFormSchema, initialData),
    [initialData],
  );

  return (
    <DynamicForm
      key={initialData?.product_id ?? "new"}
      schema={schema}
      submitLabel={isEditMode ? "Update Product" : "Add Product"}
      onSubmit={async (values) => {
        const payload: ProductFormValues = {
          ...values,
          category_id: values.category_id ? Number(values.category_id) : null,
          stocks: Number(values.stocks ?? 0),
          tax_rate: Number(values.tax_rate ?? 0),
          cost_price: Number(values.cost_price ?? 0),
          selling_price: Number(values.selling_price ?? 0),
          reorder_level: Number(values.reorder_level ?? 10),
        };

        if (isEditMode && initialData) {
          await updateProduct(initialData.product_id, payload);
        } else {
          await insertProduct(payload);
        }
        onSaved();
      }}
    />
  );
}

export function ProductInfo({
  data,
  onEdit,
  onDeleted,
}: {
  data: Product;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  return (
    <DynamicInfo
      key={data.product_id}
      schema={productFormSchema}
      data={data}
      onEdit={onEdit}
      onDelete={async () => {
        await deleteProduct(data.product_id);
        onDeleted();
      }}
    />
  );
}
