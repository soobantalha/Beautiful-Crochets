import { CategoryForm } from "@/components/admin/CategoryForm";

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Collections
        </p>
        <h1 className="font-display text-3xl font-medium">New Category</h1>
      </div>
      <CategoryForm />
    </div>
  );
}
