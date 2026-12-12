import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { Close } from "../icons";
import IconButton from "./IconButton";

const Modal = ({
  open,
  onClose,
  title,
  size = "md",
  returnFocusRef,
  initialFocusRef,
  closeLabel = "Close modal",
  children,
}) => {
  const titleId = useId();
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      if (!wasOpenRef.current) {
        previousFocusRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        wasOpenRef.current = true;
      }
      const focusTarget = initialFocusRef?.current || dialogRef.current;
      focusTarget?.focus();
      return;
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const target = returnFocusRef?.current || previousFocusRef.current;
      previousFocusRef.current = null;
      target?.focus?.();
    }
  }, [open, initialFocusRef, returnFocusRef]);

  if (!open) {
    return null;
  }

  return createPortal(
    <div
      className="ds-modal-backdrop"
      data-ds=""
      data-theme="dark"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={`ds-modal ds-glass ds-glass--strong ds-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="ds-modal__header">
          <h2 id={titleId} className="ds-modal__title">
            {title}
          </h2>
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <Close size={18} />
          </IconButton>
        </header>
        <div className="ds-modal__body">{children}</div>
      </div>
    </div>,
    document.body,
  );
};

export default Modal;
