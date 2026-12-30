import { filters } from "../lib/extensions";
import type { ExtensionFilter } from "../types/extension";

interface ExtensionFiltersProps {
  filter: ExtensionFilter;
  onChange: (filter: ExtensionFilter) => void;
}

export default function ExtensionFilters({ filter, onChange }: ExtensionFiltersProps) {
  return (
    <div className="secondary-nav">
      <h1 className="section-title">Extensions List</h1>
      <ul className="filter-list" role="list" aria-label="Filter extensions">
        {filters.map(({ value, label }) => (
          <li key={value}>
            <button
              type="button"
              className={filter === value ? "active" : undefined}
              aria-pressed={filter === value}
              onClick={() => onChange(value)}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
