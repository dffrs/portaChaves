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

const PopoverContext = createContext<{
  open: (args: { title: string; icon: ReactNode; content: ReactNode }) => void;
  close: () => void;
}>({
  open: () => null,
  close: () => null,
});

const isOpen = (popover: HTMLDivElement) => {
  return popover.matches(":popover-open");
};

export const PopoverProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [title, setTitle] = useState<string | null>(() => null);
  const [icon, setIcon] = useState<ReactNode>(() => null);
  const [content, setContent] = useState<ReactNode>(() => null);

  const ref = useRef<HTMLDivElement>(null);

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
      const popover = ref.current;
      if (!popover) return;

      if (isOpen(popover)) return;

      popover.classList.remove("slideToRight");

      setTitle(title);
      setIcon(icon);
      setContent(content);

      popover.showPopover();
    },
    [],
  );

  const close = useCallback(() => {
    const popover = ref.current;
    if (!popover) return;

    if (!isOpen(popover)) return;

    // NOTE: This will trigger the next useEffect
    popover.classList.add("slideToRight");
  }, []);

  // TODO: we can use useSyncExternalStore
  useEffect(() => {
    const popover = ref.current;
    if (!popover) return;

    const handleAnimation = (ev: AnimationEvent) => {
      if (!(ev.animationName === "slideToRight" && ev.target === popover))
        return;

      popover.hidePopover();

      setTitle(null);
      setIcon(null);
      setContent(null);

      popover.classList.remove("slideToRight");
    };

    popover.addEventListener("animationend", handleAnimation);

    return () => {
      popover.removeEventListener("animationend", handleAnimation);
    };
  }, []);

  return (
    <PopoverContext value={useMemo(() => ({ open, close }), [open, close])}>
      {children}
      <div ref={ref} popover="manual" className="h-full">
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
      </div>
    </PopoverContext>
  );
};

export const usePopover = () => {
  const ctx = use(PopoverContext);
  if (ctx == null)
    throw new Error("[Error-usePopover]: no popover provider detected.");

  return ctx;
};
