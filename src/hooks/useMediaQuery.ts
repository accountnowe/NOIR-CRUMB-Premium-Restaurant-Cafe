import { useEffect, useState } from "react";

/** Reactive media-query hook (SSR-safe). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window === "undefined" ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

export const useIsDesktop = (): boolean => useMediaQuery("(min-width: 861px)");
export const useFinePointer = (): boolean => useMediaQuery("(pointer: fine)");
