import Form from "next/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categoryLabels, provinceLabels } from "@/content/taxonomy";
import {
  sortOptions,
  type DestinationFilters,
} from "@/lib/validations/destination-filters";

const fieldClass =
  "border-input bg-card dark:bg-card h-11 w-full rounded-md border px-3 text-base shadow-none md:text-sm";

function Field(props: {
  label: string;
  name: string;
  value: string;
  options: Record<string, string>;
  anyLabel?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      <span className="mb-1.5 block">{props.label}</span>
      <select
        name={props.name}
        defaultValue={props.value}
        className={fieldClass}
      >
        {props.anyLabel && <option value="">{props.anyLabel}</option>}
        {Object.entries(props.options).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DestinationFiltersForm({
  filters,
}: {
  filters: DestinationFilters;
}) {
  return (
    <Form
      action="/destinations"
      // Remount when the URL changes so uncontrolled fields show its values.
      key={JSON.stringify(filters)}
      className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]"
    >
      <label className="block text-sm font-medium">
        <span className="mb-1.5 block">Search</span>
        <Input
          type="search"
          name="q"
          maxLength={80}
          defaultValue={filters.q}
          placeholder="Name, district or province"
          className={fieldClass}
        />
      </label>
      <Field
        label="Category"
        name="category"
        value={filters.category ?? ""}
        options={categoryLabels}
        anyLabel="All categories"
      />
      <Field
        label="Province"
        name="province"
        value={filters.province ?? ""}
        options={provinceLabels}
        anyLabel="All provinces"
      />
      <Field
        label="Sort by"
        name="sort"
        value={filters.sort}
        options={sortOptions}
      />
      <Button type="submit" size="lg" className="h-11 sm:max-lg:col-span-2">
        Apply
      </Button>
    </Form>
  );
}
