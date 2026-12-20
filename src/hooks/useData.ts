import { useState, useEffect } from "react";
import { message } from "../api/client";
import type { AsyncState } from "../types";
export function useData<T>(load: () => Promise<T>) {
  const [state, set] = useState<AsyncState<T>>({ status: "loading" });
  const [tick, bump] = useState(0);
  useEffect(() => {
    let active = true;
    set({ status: "loading" });
    load()
      .then((data) => {
        if (active) set({ status: "success", data });
      })
      .catch((e) => {
        if (active) set({ status: "error", error: message(e) });
      });
    return () => {
      active = false;
    };
  }, [load, tick]);
  return { ...state, retry: () => bump((v) => v + 1) };
}
