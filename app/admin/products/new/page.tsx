import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Catalog Management
        </p>
        <h1 className="font-display text-3xl font-medium">New Product</h1>
      </div>
      <ProductForm />
    </div>
  );
}
