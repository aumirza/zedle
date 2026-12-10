import { useCallback, useEffect, useRef, useState } from "react";

interface AsyncState<T> {
  data: T | null;
  hasError: boolean;
  isLoading: boolean;
}

/**
 * Loads data on mount and whenever `load` changes, ignoring responses that
 * arrive after a newer request. `load` must be stable (module-level function
 * or `useCallback`).
 */
export function useAsyncData<T>(load: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    hasError: false,
    isLoading: true,
  });
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    latestRequest.current += 1;
    const request = latestRequest.current;
    setState({ data: null, hasError: false, isLoading: true });
    try {
      const data = await load();
      if (request !== latestRequest.current) return;
      setState({ data, hasError: false, isLoading: false });
    } catch {
      if (request !== latestRequest.current) return;
      setState({ data: null, hasError: true, isLoading: false });
    }
  }, [load]);

  useEffect(() => {
    reload();
    return () => {
      latestRequest.current += 1;
    };
  }, [reload]);

  /** Replaces the data, e.g. with what an update returned. */
  const setData = useCallback((data: T) => {
    latestRequest.current += 1;
    setState({ data, hasError: false, isLoading: false });
  }, []);

  return { ...state, reload, setData };
}
