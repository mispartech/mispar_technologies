import { useReducer, type ReactNode } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { actionErrorMessage, actionReducer, canConfirm, initialActionState } from '../api/actions';

/**
 * A button that opens a confirm dialog and runs `onConfirm` once. The confirm
 * button is disabled while the request is pending or the input is invalid; a
 * failure keeps the dialog open with a message, success closes it and toasts.
 */
export default function ConfirmActionDialog({
  label,
  title,
  description,
  confirmLabel,
  danger,
  disabled,
  disabledReason,
  inputValid = true,
  successMessage,
  onOpen,
  onConfirm,
  children,
}: {
  label: string;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  inputValid?: boolean;
  successMessage: string;
  onOpen?: () => void;
  onConfirm: () => Promise<unknown>;
  children?: ReactNode;
}) {
  const [state, dispatch] = useReducer(actionReducer, initialActionState);

  const confirm = async () => {
    if (!canConfirm(state, inputValid)) return;
    dispatch({ type: 'confirm' });
    try {
      await onConfirm();
      dispatch({ type: 'succeeded' });
      toast.success(successMessage);
    } catch (error) {
      const message = actionErrorMessage(error);
      dispatch({ type: 'failed', message });
      toast.error(message);
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        title={disabled ? disabledReason : undefined}
        onClick={() => {
          onOpen?.();
          dispatch({ type: 'open' });
        }}
        className={`inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 ${
          danger
            ? 'border-red-400/30 text-red-300 hover:bg-red-400/10'
            : 'border-white/10 text-white/80 hover:bg-white/5'
        }`}
      >
        {label}
      </button>
      <Dialog open={state.open} onOpenChange={(open) => !open && dispatch({ type: 'close' })}>
        <DialogContent className="border-white/10 bg-navy-dark text-white">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="text-white/60">{description}</DialogDescription>
          </DialogHeader>
          {children}
          {state.error && (
            <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-200" role="alert">
              {state.error}
            </p>
          )}
          <DialogFooter className="gap-2">
            <button
              type="button"
              onClick={() => dispatch({ type: 'close' })}
              disabled={state.pending}
              className="h-9 rounded-lg border border-white/10 px-4 text-sm text-white/80 hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={!canConfirm(state, inputValid)}
              className={`h-9 rounded-lg px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                danger ? 'bg-red-500 text-white hover:bg-red-400' : 'bg-cyan text-navy-dark hover:bg-cyan-light'
              }`}
            >
              {state.pending ? 'Working…' : confirmLabel}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
