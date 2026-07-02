import { X } from "lucide-react";
import {
  createContext,
  FunctionComponent,
  PropsWithChildren,
  ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button, Badge } from ".";

const DialogContext = createContext<{
  open: (args: { title: string; icon: ReactNode; content: ReactNode }) => void;
  close: () => void;
}>({
  open: () => null,
  close: () => null,
});

export const DialogProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [title, setTitle] = useState<string | null>(() => null);
  const [icon, setIcon] = useState<ReactNode>(() => null);
  const [content, setContent] = useState<ReactNode>(() => null);

  const ref = useRef<HTMLDialogElement>(null);

  const open = useCallback(
    ({
      title,
      icon,
      content,
    }: {
      title: string;
      icon: ReactNode;
      content: ReactNode;
    }) => {
      const dialog = ref.current;
      if (!dialog) return;

      dialog.classList.remove("slideToRight");

      setTitle(title);
      setIcon(icon);
      setContent(content);

      dialog.showModal();
    },
    [],
  );

  const close = useCallback(() => {
    const dialog = ref.current;
    if (!dialog) return;

    dialog.classList.add("slideToRight");
  }, []);

  // TODO: we can use useSyncExternalStore
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleAnimation = (ev: AnimationEvent) => {
      if (!(ev.animationName === "slideToRight" && ev.target === dialog))
        return;

      dialog.close();

      setTitle(null);
      setIcon(null);
      setContent(null);

      dialog.classList.remove("slideToRight");
    };

    dialog.addEventListener("animationend", handleAnimation);

    return () => {
      dialog.removeEventListener("animationend", handleAnimation);
    };
  }, []);

  return (
    <DialogContext value={useMemo(() => ({ open, close }), [open, close])}>
      {children}
      <dialog ref={ref} className="h-full">
        <div
          className="d-flex y-center x-space-between g-md p-sm"
          style={{ borderBottom: "var(--color-base-dim) 1px solid" }}
        >
          <div className="d-flex y-center g-md">
            <Badge variant="neutral">{icon}</Badge>
            <p className="ink font-md weight-md">{title}</p>
          </div>
          <Button variant="secondary" onClick={close}>
            <X className="ink-dim"></X>
          </Button>
        </div>
        {content}
      </dialog>
    </DialogContext>
  );
};

export const useDialog = () => {
  const ctx = use(DialogContext);
  if (ctx == null)
    throw new Error("[Error-useDialog]: no dialog provider detected.");

  return ctx;
};
