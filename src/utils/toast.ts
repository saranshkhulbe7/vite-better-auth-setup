// src/lib/app-toast.ts
import { toast } from "sonner";
import type { ExternalToast } from "sonner";

const DEFAULT_TOAST_OPTIONS: ExternalToast = {
  duration: 3000,
  position: "top-center",
  style: {
    background: "#333",
    color: "#fff",
    fontSize: "16px",
    borderRadius: "8px",
  },
};

export const appToast = {
  success: (message: string, options?: ExternalToast) =>
    toast.success(message, { ...DEFAULT_TOAST_OPTIONS, ...options }),

  error: (message: string, options?: ExternalToast) =>
    toast.error(message, { ...DEFAULT_TOAST_OPTIONS, ...options }),

  info: (message: string, options?: ExternalToast) =>
    toast(message, { ...DEFAULT_TOAST_OPTIONS, ...options }),

  loading: (message: string, options?: ExternalToast) =>
    toast.loading(message, { ...DEFAULT_TOAST_OPTIONS, ...options }),

  dismiss: (id?: string | number) => toast.dismiss(id),
};
