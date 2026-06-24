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
  open: (content: ReactNode) => void;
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
  const [content, setContent] = useState<ReactNode>(() => null);

  const ref = useRef<HTMLDivElement>(null);

  const open = useCallback((content: ReactNode) => {
    const popover = ref.current;
    if (!popover) return;

    if (isOpen(popover)) return;

    setContent(content);

    popover.showPopover();
  }, []);

  const close = useCallback(() => {
    const popover = ref.current;
    if (!popover) return;

    if (!isOpen(popover)) return;

    setContent(null);

    popover.hidePopover();
  }, []);

  return (
    <PopoverContext value={useMemo(() => ({ open, close }), [open, close])}>
      {children}
      <div ref={ref} popover="manual" className="h-full">
        <div className="d-flex y-center g-md p-sm">
          <div className="d-flex y-center g-md" style={{ width: "300px" }}>
            <Badge variant="neutral">
              <Archive />
            </Badge>
            <p className="ink font-md">{content}</p>
          </div>
          <Button variant="secondary" onClick={close}>
            <X></X>
          </Button>
        </div>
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
