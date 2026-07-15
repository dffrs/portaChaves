import {
  FunctionComponent,
  ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type Pages } from "../util";
import { Button, Nav, useDialog } from "../components";
import { Plus } from "lucide-react";

export * from "./keys-page";
export * from "./doors-page";
export * from "./archives-page";
export * from "./floors-page";
export * from "./zones-page";

export type RowsMetaData = {
  current: number;
  total: number;
};

export type AddDialogContent = {
  title: string;
  content: ReactNode;
};

type Props = {
  page: Pages;
  children: (args: {
    page: Pages;
    filter: string | undefined;
    setRowsMetaData: (arg: RowsMetaData) => void;
    setAddContent: (arg: AddDialogContent) => void;
    closeAddDialog: () => void;
  }) => ReactNode;
};

export const PageContent: FunctionComponent<Props> = ({ children, page }) => {
  const [rowsMetaData, setRowsMetaData] = useState<RowsMetaData | null>(
    () => null,
  );
  const [filter, setFilter] = useState<string | undefined>(() => undefined);
  const [addContent, setAddContent] = useState<AddDialogContent | null>(
    () => null,
  );

  const { open, close } = useDialog();

  const ref = useRef<HTMLInputElement>(null);

  // NOTE: on page change, reset filter & input
  useLayoutEffect(() => {
    const input = ref.current;
    if (!input) return;

    input.value = "";
    setFilter(undefined);
    setAddContent(null);
  }, [page]);

  return (
    <section className="w-full h-full d-flex flex-column x-center y-center">
      <Nav className="d-flex x-space-between">
        <span key={page} className="d-flex y-center g-md slideIn">
          <p className="ink-base weight-md">{page}</p>
          <p className="ink-dim">&gt;</p>
          <span className="d-flex ink-dim">
            <p
              key={`current-${rowsMetaData?.current ?? "current"}`}
              className="slideIn"
              style={{ minWidth: "3ch" }}
            >
              {rowsMetaData?.current ?? "..."}
            </p>
            <p>de</p>
            <p
              key={`total-${rowsMetaData?.total ?? "total"}`}
              className="slideIn"
              style={{ minWidth: "3ch" }}
            >
              {rowsMetaData?.total ?? "..."}
            </p>
          </span>
        </span>
        <span className="d-flex y-center g-md">
          <Button
            type="button"
            variant="secondary"
            className="ink-muted"
            onClick={() =>
              addContent && open({ ...addContent, icon: <Plus /> })
            }
          >
            <Plus size={18} />
          </Button>
          <input
            ref={ref}
            type="search"
            placeholder="Pesquisar..."
            className="p-sm borr-md bor-sm bor-base-dim base ink-muted font-md"
            onChange={({ currentTarget: { value } }) => setFilter(value)}
          />
        </span>
      </Nav>
      <section className="w-full h-full base-muted">
        {children({
          page,
          filter,
          setRowsMetaData,
          setAddContent,
          closeAddDialog: close,
        })}
      </section>
    </section>
  );
};
