import {
  FunctionComponent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { type Pages } from "../util";
import { Nav } from "../components";

export * from "./keys-page";
export * from "./doors-page";
export * from "./archives-page";

type Props = {
  page: Pages;
  children: (args: { page: Pages; filter: string | undefined }) => ReactNode;
};

// TODO: remove me
const current = 14;
const total = 14;

export const PageContent: FunctionComponent<Props> = ({ children, page }) => {
  const [filter, setFilter] = useState<string | undefined>(() => undefined);
  const ref = useRef<HTMLInputElement>(null);

  // NOTE: on page change, reset filter & input
  useEffect(() => {
    const input = ref.current;
    if (!input) return;

    input.value = "";
    setFilter(undefined);
  }, [page]);

  return (
    <section className="w-full h-full d-flex flex-column x-center y-center">
      <Nav className="d-flex x-space-between">
        <span key={page} className="d-flex y-center g-md slideIn">
          <p className="ink-base weight-md">{page}</p>
          <p className="ink-dim">&gt;</p>
          <p className="ink-dim">
            {current} de {total}
          </p>
        </span>
        <input
          ref={ref}
          type="search"
          placeholder="Pesquisar..."
          className="p-sm borr-md bor-sm bor-base-dim base ink-muted"
          onChange={({ currentTarget: { value } }) => setFilter(value)}
        />
      </Nav>
      <section className="w-full h-full base-muted">
        {children({ page, filter })}
      </section>
    </section>
  );
};
