import { Archive, X } from "lucide-react";
import {
  createContext,
  FunctionComponent,
  PropsWithChildren,
  ReactNode,
  use,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button, Badge } from ".";

const PopoverContext = createContext<{
  open: (args: { title: string; content: ReactNode }) => void;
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
  const [content, setContent] = useState<ReactNode>(() => null);

  const ref = useRef<HTMLDivElement>(null);

  const open = useCallback(
    ({ title, content }: { title: string; content: ReactNode }) => {
      const popover = ref.current;
      if (!popover) return;

      if (isOpen(popover)) return;

      setTitle(title);
      setContent(content);

      popover.showPopover();
    },
    [],
  );

  const close = useCallback(() => {
    const popover = ref.current;
    if (!popover) return;

    if (!isOpen(popover)) return;

    setTitle(null);
    setContent(null);

    popover.hidePopover();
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
            <Badge variant="neutral">
              <Archive />
            </Badge>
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
