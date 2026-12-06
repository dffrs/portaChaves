import { X } from "lucide-react";
import {
  AnimationEventHandler,
  createContext,
  FunctionComponent,
  PropsWithChildren,
  use,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from ".";

const TIMEOUT = 5_000;

type ToastType = "error";
type Toast = {
  id?: string | number;
  title: string;
  type?: ToastType;
  timer?: number;
};

const ToastContext = createContext<{
  show: (args: Toast) => void;
  close: (toDeleteId: NonNullable<Toast["id"]>) => void;
}>({
  show: () => null,
  close: () => null,
});

type ToastProps = Omit<Toast, "title"> & {
  onClose: (toDeleteId: NonNullable<Toast["id"]>) => void;
};

const Toast: FunctionComponent<PropsWithChildren<ToastProps>> = ({
  id,
  timer,
  onClose,
  children,
}) => {
  const timerRef = useRef<HTMLSpanElement>(null);

  const onAnimationEnd: AnimationEventHandler<HTMLSpanElement> =
    useCallback(() => {
      if (id == null) return;

      onClose(id);
    }, [id, onClose]);

  return (
    <span
      className="toast"
      data-timeout={timer}
      // this is a fix for electron, since it does not recognize --timeout: attr(data-timeout ms, 5000);
      style={{ "--timeout": timer + "ms" } as React.CSSProperties}
      onAnimationEnd={onAnimationEnd}
    >
      <span ref={timerRef} className="toast-timer" />
      <span className="toast-division">
        <Button
          id={String(id)}
          variant="secondary"
          className="ink-error base-error"
          onClick={id ? () => onClose(id) : () => null}
        >
          <X size={18} />
        </Button>
        <span className="toast-text">{children}</span>
      </span>
    </span>
  );
};

export const ToastProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<Toast[]>(() => []);

  const show = useCallback(({ id, title, type, timer }: Toast) => {
    setToasts((prev) => {
      return [
        ...prev,
        {
          id: id ?? crypto.randomUUID(),
          title,
          type: type ?? "error",
          timer: timer ?? TIMEOUT,
        },
      ];
    });
  }, []);

  const close = useCallback((toDeleteId: string | number) => {
    setToasts((prev) => prev.filter((t) => t.id !== toDeleteId));
  }, []);

  return (
    <ToastContext value={useMemo(() => ({ show, close }), [show, close])}>
      {children}
      <ul className="toast-container">
        {toasts?.map(({ title, id, ...rest }) => {
          return (
            <li key={id}>
              <Toast id={id} onClose={close} {...rest}>
                {title}
              </Toast>
            </li>
          );
        })}
      </ul>{" "}
    </ToastContext>
  );
};

export const useToast = () => {
  const ctx = use(ToastContext);
  if (ctx == null)
    throw new Error("[Error-useToast]: no toast provider detected.");

  return ctx;
};
