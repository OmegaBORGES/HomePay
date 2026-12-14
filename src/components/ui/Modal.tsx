import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
};

export function Modal({ title, isOpen, onClose, children, wide }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (isOpen && !dialog.open) {
      dialog.showModal();
    }
    if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className={`m-auto w-[calc(100%-2rem)] rounded-2xl border border-stone-200 bg-white p-0 shadow-xl backdrop:bg-stone-900/40 ${wide ? "max-w-3xl" : "max-w-lg"}`}
    >
      {isOpen ? (
        <div className="p-5">
          <header className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
            <button type="button" onClick={onClose} className="rounded-lg p-1 text-stone-500 hover:bg-stone-100" aria-label="Fechar">
              <X className="size-5" />
            </button>
          </header>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}
