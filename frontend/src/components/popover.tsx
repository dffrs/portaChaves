import { Archive, X } from "lucide-react";
import {
  createContext,
  FunctionComponent,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button, Badge } from ".";

const PopoverContext = createContext<{ open: (content: ReactNode) => void }>({
  open: () => null,
});

export const PopoverProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [content, setContent] = useState<ReactNode>(() => null);

  const ref = useRef<HTMLDivElement>(null);

  const open = useCallback((content: ReactNode) => {
    const popover = ref.current;
    if (!popover) return;

    setContent(content);

    popover.togglePopover();
  }, []);

  return (
    <PopoverContext value={useMemo(() => ({ open }), [open])}>
      {children}
      <div ref={ref} popover="manual" className="h-full">
        <div className="d-flex y-center g-md p-sm">
          <div className="d-flex y-center g-md" style={{ width: "300px" }}>
            <Badge variant="neutral">
              <Archive />
            </Badge>
            <p className="ink font-md">{content}</p>
          </div>
          <Button variant="secondary">
            <X></X>
          </Button>
        </div>
      </div>
    </PopoverContext>
  );
};

export const usePopover = () => {
  const ctx = useContext(PopoverContext);
  if (ctx == null)
    throw new Error("[Error-usePopover]: no popover provider detected.");

  return ctx;
};
