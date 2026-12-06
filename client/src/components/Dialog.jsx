/*
 * Stellt die gemeinsame Hülle für modale Fenster mit dem nativen HTML-dialog-Element
 * bereit. Sie öffnet das Fenster und verbindet Schließen-Button, Escape-Taste und
 * Klick auf den Hintergrund mit der übergebenen Schließfunktion.
 */

import { useEffect, useRef } from "react";
import Icon from "./Icon";
export default function Dialog({ title, onClose, children, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-inner">
        <button
          className="icon-button dialog-close"
          aria-label="Schließen"
          onClick={onClose}
        >
          <Icon name="cross" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
