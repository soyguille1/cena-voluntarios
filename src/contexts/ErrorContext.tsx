"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type AppError = {
  id: string;
  title: string;
  message: string;
  detail?: string;
  timestamp: Date;
};

type ErrorContextType = {
  errors: AppError[];
  addError: (title: string, message: string, detail?: string) => void;
  removeError: (id: string) => void;
  clearErrors: () => void;
};

const ErrorContext = createContext<ErrorContextType | null>(null);

export function ErrorProvider({ children }: { children: ReactNode }) {
  const [errors, setErrors] = useState<AppError[]>([]);

  const addError = useCallback((title: string, message: string, detail?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const error: AppError = {
      id,
      title: title || "Error",
      message,
      detail,
      timestamp: new Date(),
    };
    setErrors((prev) => [...prev, error]);
  }, []);

  const removeError = useCallback((id: string) => {
    setErrors((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  return (
    <ErrorContext.Provider value={{ errors, addError, removeError, clearErrors }}>
      {children}
    </ErrorContext.Provider>
  );
}

export function useError() {
  const ctx = useContext(ErrorContext);
  if (!ctx) {
    throw new Error("useError debe usarse dentro de un <ErrorProvider>");
  }
  return ctx;
}
