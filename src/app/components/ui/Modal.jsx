import { X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

function Modal({ open, onClose, children, title = "Сообщение" }) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="absolute inset-0 bg-neutral-900/55 backdrop-blur-[1px]"
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-neutral-200 bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-3">
          <h2
            id="modal-title"
            className="text-base font-semibold text-neutral-900"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="pt-4 text-sm leading-relaxed text-neutral-600">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default Modal;