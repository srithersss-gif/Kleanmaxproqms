import { useEffect, useRef } from 'react';

export interface QuotationShortcutHandlers {
  onSave?: () => void | Promise<any>;
  onPrint?: () => void | Promise<any>;
  onDownloadPdf?: () => void | Promise<any>;
  onDownloadDocx?: () => void | Promise<any>;
  onAddCustomLine?: () => void;
}

/**
 * Registers quotation keyboard shortcuts:
 * - Ctrl/Cmd + S: Save / update quotation to DB
 * - Ctrl/Cmd + P: Print quotation
 * - Ctrl/Cmd + D: Download PDF
 * - Ctrl/Cmd + Shift + D: Download Word (.docx)
 * - Ctrl/Cmd + N: Add new blank custom line item
 *
 * Native editing shortcuts (Ctrl/Cmd + C, X, V, A, Z, Y) are intentionally
 * left untouched so copy/cut/paste/select-all/undo/redo always work normally.
 */
export function useQuotationShortcuts(handlers: QuotationShortcutHandlers) {
  const handlersRef = useRef<QuotationShortcutHandlers>(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;

      const key = e.key.toLowerCase();

      // Never intercept native clipboard / editing shortcuts
      if (key === 'c' || key === 'x' || key === 'v' || key === 'a' || key === 'z' || key === 'y') {
        return;
      }

      if (key === 's' && !e.shiftKey && handlersRef.current.onSave) {
        e.preventDefault();
        handlersRef.current.onSave();
      } else if (key === 'p' && !e.shiftKey && handlersRef.current.onPrint) {
        e.preventDefault();
        handlersRef.current.onPrint();
      } else if (key === 'd' && e.shiftKey && handlersRef.current.onDownloadDocx) {
        e.preventDefault();
        handlersRef.current.onDownloadDocx();
      } else if (key === 'd' && !e.shiftKey && handlersRef.current.onDownloadPdf) {
        e.preventDefault();
        handlersRef.current.onDownloadPdf();
      } else if (key === 'n' && !e.shiftKey && handlersRef.current.onAddCustomLine) {
        e.preventDefault();
        handlersRef.current.onAddCustomLine();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}

