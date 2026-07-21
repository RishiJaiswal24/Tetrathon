"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "fintech_prototype_session_v1";

function readStorage() {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStorage(data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota / serialization errors in this prototype
  }
}

/**
 * Simple client-side store (no auth/backend DB) that keeps the current
 * user's credit result, risk result, and form inputs in sync across pages
 * like Dashboard, Reports, and the floating chatbot's context.
 */
export function useAssessmentStore() {
  const [state, setState] = useState({});

  useEffect(() => {
    setState(readStorage());
  }, []);

  const update = useCallback((patch) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      writeStorage(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    writeStorage({});
    setState({});
  }, []);

  return { ...state, update, clear };
}
