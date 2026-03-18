import { useCallback, useEffect, useRef, useState } from "react";

interface UseFetchResult<T> {
  data: T | null;
  error: string;
  loading: boolean;
  refetch: () => void;
}

/**
 * Generic data fetching hook that eliminates repeated fetch+state boilerplate.
 * Pass `null` as url to skip fetching (useful for conditional fetches).
 */
export function useFetch<T>(url: string | null): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(url !== null);
  const urlRef = useRef(url);
  urlRef.current = url;

  const fetchData = useCallback(async () => {
    const currentUrl = urlRef.current;
    if (currentUrl === null) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(currentUrl);
      if (!res.ok) {
        setError(`Request failed (${String(res.status)})`);
        return;
      }
      const json = (await res.json()) as T;
      setData(json);
    } catch {
      setError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (url === null) {
      setLoading(false);
      return;
    }
    fetchData();
  }, [url, fetchData]);

  return { data, error, loading, refetch: fetchData };
}
