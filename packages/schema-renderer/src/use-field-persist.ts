"use client";

import { useCallback, useRef, useState } from "react";
import type { PersistStatus } from "./types";

interface UseFieldPersistReturn {
  debouncedPersist: (path: string, value: unknown, delay?: number) => void;
  errors: Record<string, string>;
  persist: (path: string, value: unknown) => Promise<void>;
  statuses: Record<string, PersistStatus>;
}

/**
 * Hook for field-level persistence with debouncing,
 * status tracking, and error handling.
 */
export function useFieldPersist(
  persistEndpoint: string
): UseFieldPersistReturn {
  const [statuses, setStatuses] = useState<Record<string, PersistStatus>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {}
  );
  const savedTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const persist = useCallback(
    async (path: string, value: unknown) => {
      setStatuses((prev) => ({ ...prev, [path]: "saving" }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[path];
        return next;
      });

      try {
        const response = await fetch(persistEndpoint, {
          body: JSON.stringify({ path, value }),
          headers: { "Content-Type": "application/json" },
          method: "PATCH",
        });

        if (!response.ok) {
          const data = (await response.json()) as {
            error?: string;
          };
          throw new Error(data.error ?? "Failed to save");
        }

        setStatuses((prev) => ({ ...prev, [path]: "saved" }));

        if (savedTimers.current[path]) {
          clearTimeout(savedTimers.current[path]);
        }
        savedTimers.current[path] = setTimeout(() => {
          setStatuses((prev) => ({ ...prev, [path]: "idle" }));
        }, 2000);
      } catch (err) {
        setStatuses((prev) => ({ ...prev, [path]: "error" }));
        setErrors((prev) => ({
          ...prev,
          [path]: err instanceof Error ? err.message : "Failed to save",
        }));
      }
    },
    [persistEndpoint]
  );

  const debouncedPersist = useCallback(
    (path: string, value: unknown, delay = 500) => {
      if (debounceTimers.current[path]) {
        clearTimeout(debounceTimers.current[path]);
      }
      debounceTimers.current[path] = setTimeout(() => {
        persist(path, value).catch(() => undefined);
      }, delay);
    },
    [persist]
  );

  return { debouncedPersist, errors, persist, statuses };
}
