import { FunctionComponent, ReactNode } from "react";
import { type Pages } from "../util";
import { Nav } from "../components";

export * from "./keys-page.tsx";
export * from "./doors-page.tsx";
export * from "./archives-page.tsx";

type Props = {
  page: Pages;
  children: (args: { page: Pages }) => ReactNode;
};

// TODO: remove me
const current = 14;
const total = 14;

export const PageContent: FunctionComponent<Props> = ({ children, page }) => {
  return (
    <section className="w-full h-full d-flex flex-column x-center y-center">
      <Nav className="d-flex x-space-between">
        <span key={page} className="d-flex y-center g-md slideIn">
          <p className="ink-base" style={{ fontWeight: "bold" }}>
            {page}
          </p>
          <p className="ink-dim">&gt;</p>
          <p className="ink-dim">
            {current} de {total}
          </p>
        </span>
        <input
          type="search"
          placeholder="Pesquisar..."
          className="p-sm borr-md bor-sm bor-base-dim base ink-muted"
        />
      </Nav>
      <section className="w-full h-full base-muted">
        {children({ page })}
      </section>
    </section>
  );
};
