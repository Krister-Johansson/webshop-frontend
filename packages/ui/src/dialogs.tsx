import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@ui-sdk/react/alert-dialog';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import { LoaderCircle, X } from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { cn } from './cn';
import { ErrorNotice, errorMessage } from './feedback';
import {
  buttonDanger,
  buttonOutline,
  buttonPrimary,
  dialogBackdrop,
  dialogContent,
} from './styles';

type Trigger = {
  /** The text of the button that opens the dialog. */
  label: ReactNode;
  /** An accessible name when the label alone is not clear, such as "Refund Head lamp". */
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
};

/** A spinner for a button while its action runs. */
export function Spinner({ className }: { className?: string }) {
  return (
    <LoaderCircle
      aria-hidden
      className={cn('size-4 animate-spin motion-reduce:animate-none', className)}
    />
  );
}

/**
 * Asks before an action, such as Refund order. The dialog stays open while `onConfirm` runs and
 * shows its error, and closes when it succeeds.
 */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  danger = false,
  onConfirm,
  children,
}: {
  trigger: Trigger;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  /** Red confirm button, for actions that take something back. */
  danger?: boolean;
  /** Throws to keep the dialog open with the error. */
  onConfirm: () => Promise<unknown>;
  /** Extra content between the description and the buttons. */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const confirm = async () => {
    setPending(true);
    setError(undefined);
    try {
      await onConfirm();
      setOpen(false);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next, details) => {
        if (pending && !next) details.cancel();
        else {
          setOpen(next);
          if (next) setError(undefined);
        }
      }}
    >
      <AlertDialogTrigger
        aria-label={trigger.ariaLabel}
        disabled={trigger.disabled}
        className={trigger.className}
      >
        {trigger.label}
      </AlertDialogTrigger>
      <AlertDialogBackdrop className={dialogBackdrop} />
      <AlertDialogContent className={dialogContent}>
        <div className="flex flex-col gap-1">
          <AlertDialogTitle className="font-semibold text-base tracking-tight">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground text-sm">
            {description}
          </AlertDialogDescription>
        </div>
        {children}
        {error && <ErrorNotice title="That did not work">{error}</ErrorNotice>}
        <div className="flex flex-wrap justify-end gap-2">
          <AlertDialogClose className={buttonOutline} disabled={pending}>
            Go back
          </AlertDialogClose>
          <button
            type="button"
            className={danger ? buttonDanger : buttonPrimary}
            disabled={pending}
            onClick={confirm}
          >
            {pending && <Spinner />}
            {confirmLabel}
          </button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * A form in a dialog, such as Create item. `onSubmit` gets the form's values; it throws to keep
 * the dialog open with the error, and the dialog closes when it succeeds. The fields start over
 * each time the dialog opens.
 */
export function FormDialog({
  trigger,
  title,
  description,
  submitLabel,
  onSubmit,
  children,
  danger = false,
}: {
  trigger: Trigger;
  title: string;
  description?: ReactNode;
  submitLabel: string;
  onSubmit: (values: FormData) => Promise<unknown>;
  /** The fields. Give each a `name`. */
  children: ReactNode;
  /** Red submit button, such as Cancel order. */
  danger?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(undefined);
    try {
      await onSubmit(new FormData(event.currentTarget));
      setOpen(false);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next, details) => {
        if (pending && !next) {
          details.cancel();
          return;
        }
        setOpen(next);
        if (next) {
          setError(undefined);
          setOpened((count) => count + 1);
        }
      }}
    >
      <DialogTrigger
        aria-label={trigger.ariaLabel}
        disabled={trigger.disabled}
        className={trigger.className}
      >
        {trigger.label}
      </DialogTrigger>
      <DialogBackdrop className={dialogBackdrop} />
      <DialogContent className={dialogContent}>
        <div className="flex flex-col gap-1 pr-8">
          <DialogTitle className="font-semibold text-base tracking-tight">{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-muted-foreground text-sm">
              {description}
            </DialogDescription>
          )}
        </div>
        <form key={opened} onSubmit={submit} className="flex flex-col gap-4">
          {children}
          {error && <ErrorNotice title="That did not work">{error}</ErrorNotice>}
          <div className="flex flex-wrap justify-end gap-2">
            <DialogClose type="button" className={buttonOutline} disabled={pending}>
              Close
            </DialogClose>
            <button
              type="submit"
              className={danger ? buttonDanger : buttonPrimary}
              disabled={pending}
            >
              {pending && <Spinner />}
              {submitLabel}
            </button>
          </div>
        </form>
        <DialogClose
          aria-label="Close"
          className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X aria-hidden className="size-4" />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
