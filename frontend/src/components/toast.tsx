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
  type: ToastType;
  timer?: number;
};

const ToastContext = createContext<{
  open: (args: Toast) => void;
  close: (toDeleteId: NonNullable<Toast["id"]>) => void;
}>({
  open: () => null,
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
      if (id == undefined) return;

      onClose(id);
    }, [id, onClose]);

  return (
    <span
      data-timeout={timer}
      // this is a fix for electron, since it does not recognize --timeout: attr(data-timeout ms, 5000);
      style={{ "--timeout": timer + "ms" } as React.CSSProperties}
      className="bg-pop rounded-xl p-2 shadow-md flex flex-col items-start shrink-wrapper border-2 border-solid border-secondary"
      onAnimationEnd={onAnimationEnd}
    >
      <span ref={timerRef} className="h-1 w-full rounded-xl shrink" />
      <span className="flex items-center">
        <Button
          id={String(id)}
          variant="main"
          onClick={id ? () => onClose(id) : () => null}
        >
          <X className="ink-dim" />
        </Button>
        <span className="max-w-[30ch] overflow-ellipsis whitespace-nowrap overflow-clip mr-4">
          {children}
        </span>
      </span>
    </span>
  );
};

export const ToastProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<Toast[]>(() => []);

  const open = useCallback(({ id, title, type, timer }: Toast) => {
    setToasts((prev) => {
      return [
        ...prev,
        {
          id: id ?? crypto.randomUUID(),
          title,
          type,
          timer: timer ?? TIMEOUT,
        },
      ];
    });
  }, []);

  const close = useCallback((toDeleteId: string | number) => {
    setToasts((prev) => prev.filter((t) => t.id !== toDeleteId));
  }, []);

  return (
    <ToastContext value={useMemo(() => ({ open, close }), [open, close])}>
      {children}
      <ul className="absolute bottom-10 left-[50%] max-h-96 py-0 flex flex-col gap-y-2 overflow-hidden z-50">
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
