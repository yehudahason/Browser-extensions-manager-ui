import { useLayoutEffect, useRef, useState } from "react";
import Card from "../components/Card";
import ExtensionFilters from "../components/ExtensionFilters";
import ThemeHeader from "../components/ThemeHeader";
import { useExtensions } from "../hooks/useExtensions";
import { filterExtensions } from "../lib/extensions";
import type { ExtensionFilter } from "../types/extension";

type CardAction = "remove" | "toggle";

export default function Home() {
  const { extensions, status, toggle, remove } = useExtensions();
  const [filter, setFilter] = useState<ExtensionFilter>("all");
  const [announcement, setAnnouncement] = useState("");
  const visibleExtensions = filterExtensions(extensions, filter);
  const mainRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<{ index: number; action: CardAction } | null>(null);

  // When a focused card disappears, move to the same control on the next
  // visible card, the previous card, or the selected filter if none remain.
  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;

    const controls = listRef.current?.querySelectorAll<HTMLElement>(
      `[data-card-action="${pending.action}"]`,
    );
    if (controls?.length) {
      controls[Math.min(pending.index, controls.length - 1)]?.focus();
    } else {
      mainRef.current?.querySelector<HTMLButtonElement>('.filter-list [aria-pressed="true"]')?.focus();
    }
  });

  function preserveFocus(name: string, action: CardAction) {
    if (listRef.current?.contains(document.activeElement)) {
      pendingFocus.current = {
        index: visibleExtensions.findIndex((extension) => extension.name === name),
        action,
      };
    }
  }

  function handleFilter(next: ExtensionFilter) {
    setFilter(next);
    setAnnouncement("");
  }

  function handleToggle(name: string) {
    const extension = visibleExtensions.find((item) => item.name === name);
    if (!extension) return;
    if (filter !== "all") preserveFocus(name, "toggle");
    toggle(name);
    setAnnouncement(`${name} ${extension.isActive ? "deactivated" : "activated"}.`);
  }

  function handleRemove(name: string) {
    preserveFocus(name, "remove");
    remove(name);
    setAnnouncement(`${name} removed.`);
  }

  const count = visibleExtensions.length;
  const filterName = filter === "all" ? "" : `${filter} `;
  const summary = status === "loading"
    ? "Loading extensions…"
    : status === "error"
      ? "Unable to load extensions. Please refresh the page to try again."
      : `${count} ${filterName}extension${count === 1 ? "" : "s"} shown.`;

  return (
    <div className="main">
      <ThemeHeader />
      <main className="extension-manager" ref={mainRef}>
        <ExtensionFilters filter={filter} onChange={handleFilter} />
        <p role="status" aria-atomic="true" className="sr-only">
          {announcement ? `${announcement} ` : ""}{summary}
        </p>
        {status !== "ready" ? (
          <p className="list-message" aria-hidden="true">{summary}</p>
        ) : count === 0 ? (
          <p className="list-message">No {filterName}extensions to display.</p>
        ) : null}
        <div className="container" ref={listRef} aria-busy={status === "loading"}>
          {visibleExtensions.map((extension) => (
            <Card key={extension.name} extension={extension} onToggle={handleToggle} onRemove={handleRemove} />
          ))}
        </div>
      </main>
    </div>
  );
}
