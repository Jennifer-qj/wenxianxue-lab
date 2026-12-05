import { useCallback, useEffect, useRef, useState, type SetStateAction } from "react";
import { browserStorage, readLocalJson, writeLocalJson } from "./localData";

/** SSR keeps the initial value; user changes are persisted synchronously, not on unload. */
export function useSavedState<T>(key: string, initial: T, validate?: (value: unknown) => boolean) {
  const [value, setValue] = useState<T>(initial);
  const [status, setStatus] = useState("");
  const current = useRef(initial);
  const options = useRef({ initial, validate });
  options.current = { initial, validate };
  useEffect(() => {
    const load = () => {
      const { initial: fallback, validate: check } = options.current;
      const saved = readLocalJson<unknown>(key, fallback);
      const valid = check ? check(saved) : sameShape(saved, fallback);
      current.current = valid ? saved as T : fallback;
      setValue(current.current);
    };
    load();
    const onStorage = (event: StorageEvent) => { if (event.key === key || event.key === null) load(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("wxlab-archive-restored", load);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("wxlab-archive-restored", load);
    };
  }, [key]);
  const update = useCallback((next: SetStateAction<T>) => {
    const resolved = typeof next === "function" ? (next as (previous: T) => T)(current.current) : next;
    current.current = resolved;
    setValue(resolved);
    const result = writeLocalJson(key, resolved, browserStorage());
    setStatus(result.ok ? "已自动保存到此浏览器" : "未能保存，请勿关闭页面；检查浏览器存储空间后重试。");
  }, [key]);
  return [value, update, status] as const;
}

function sameShape(value: unknown, fallback: unknown): boolean {
  if (fallback === null) return value === null || typeof value === "number" && Number.isFinite(value) || typeof value === "string";
  if (Array.isArray(fallback)) return Array.isArray(value) && value.length <= 1000 && value.every(item => ["string", "number", "boolean"].includes(typeof item));
  if (typeof fallback === "object") return !!value && typeof value === "object" && !Array.isArray(value);
  return typeof value === typeof fallback && (typeof value !== "number" || Number.isFinite(value));
}

export const oneOf = (...values: unknown[]) => (value: unknown) => values.includes(value);
export const integerBetween = (min: number, max: number) => (value: unknown) => typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
