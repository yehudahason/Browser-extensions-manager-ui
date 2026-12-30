import type { Extension, ExtensionFilter } from "../types/extension";

export const filters = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
] as const satisfies ReadonlyArray<{ value: ExtensionFilter; label: string }>;

export function filterExtensions(extensions: Extension[], filter: ExtensionFilter) {
  return filter === "all"
    ? extensions
    : extensions.filter((extension) => extension.isActive === (filter === "active"));
}

export function toggleExtension(extensions: Extension[], name: string) {
  return extensions.map((extension) =>
    extension.name === name ? { ...extension, isActive: !extension.isActive } : extension,
  );
}

export function removeExtension(extensions: Extension[], name: string) {
  return extensions.filter((extension) => extension.name !== name);
}

export function assetUrl(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\/+/, "");
}
