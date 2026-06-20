import { FunctionComponent } from "react";
import { type Pages } from "../util";
import { Nav } from "../components";

type Props = {
  page: Pages;
};

const current = 14;
const total = 14;

export const PageContent: FunctionComponent<Props> = ({ page }) => {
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
      <section className="w-full h-full base-success">Pagina {page}</section>
    </section>
  );
};
