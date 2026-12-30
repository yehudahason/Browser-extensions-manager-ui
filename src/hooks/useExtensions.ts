import { useEffect, useState } from "react";
import { assetUrl, removeExtension, toggleExtension } from "../lib/extensions";
import type { Extension } from "../types/extension";

export function useExtensions() {
  const [extensions, setExtensions] = useState<Extension[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadExtensions() {
      try {
        const response = await fetch(assetUrl("data.json"), { signal: controller.signal });
        if (!response.ok) throw new Error("Could not load extensions");
        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every(isExtension)) {
          throw new Error("Invalid extensions data");
        }
        if (!controller.signal.aborted) {
          setExtensions(data);
          setStatus("ready");
        }
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    void loadExtensions();
    return () => controller.abort();
  }, []);

  return {
    extensions,
    status,
    toggle: (name: string) => setExtensions((previous) => toggleExtension(previous, name)),
    remove: (name: string) => setExtensions((previous) => removeExtension(previous, name)),
  };
}

function isExtension(value: unknown): value is Extension {
  if (!value || typeof value !== "object") return false;
  const extension = value as Partial<Extension>;
  return typeof extension.logo === "string"
    && typeof extension.name === "string"
    && typeof extension.description === "string"
    && typeof extension.isActive === "boolean";
}
