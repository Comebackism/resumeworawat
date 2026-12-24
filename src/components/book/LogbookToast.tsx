"use client";

import { memo } from "react";
import { FiCheck, FiInfo, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";

export type ToastTone = "check" | "sound-on" | "sound-off" | "info";

export interface ToastPayload {
  message: string;
  tone?: ToastTone;
}

export interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
}

interface LogbookToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case "check":
      return <FiCheck size={14} aria-hidden="true" />;
    case "sound-on":
      return <FiVolume2 size={14} aria-hidden="true" />;
    case "sound-off":
      return <FiVolumeX size={14} aria-hidden="true" />;
    default:
      return <FiInfo size={14} aria-hidden="true" />;
  }
}

export const LogbookToast = memo(function LogbookToast({
  toast,
  onDismiss,
}: LogbookToastProps) {
  return (
    <div
      className="logbook-toast-region"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {toast ? (
        <div key={toast.id} className="logbook-toast">
          <span className="logbook-toast-icon" aria-hidden="true">
            <ToastIcon tone={toast.tone} />
          </span>
          <span className="logbook-toast-msg">{toast.message}</span>
          <button
            type="button"
            className="logbook-toast-close"
            onClick={onDismiss}
            aria-label="ปิดการแจ้งเตือน"
          >
            <FiX size={14} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
});
