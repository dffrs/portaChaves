import { Key } from "lucide-react";
import {
  Badge,
  Layout,
  PAGE_BUTTONS,
  PageButton,
  PageButtonFallback,
  Sidebar,
} from "./components";
import { type Pages, PAGES } from "./util";
import { Suspense, useState } from "react";
import { PageContent } from "./pages";
import { ArchivesPage } from "./pages/archives-page";
import { DoorsPage } from "./pages/doors-page";
import { KeysPage } from "./pages/keys-page";

function App() {
  const [page, setPage] = useState<Pages>(() => PAGES.KEYS);

  const onPageSelect: React.MouseEventHandler<HTMLButtonElement> = ({
    currentTarget: { id },
  }) => {
    setPage(id as Pages);
  };

  return (
    <Layout>
      <Sidebar>
        <Sidebar.Header>
          <Key className="logo" />
          <p>Porta Chaves</p>
        </Sidebar.Header>
        <Sidebar.Options>
          {PAGE_BUTTONS.map((button) => (
            <Sidebar.Option key={button.id}>
              <Suspense
                key={button.id}
                fallback={
                  <PageButtonFallback
                    {...button}
                    variant={page === button.id ? "secondary" : "main"}
                    onClick={onPageSelect}
                  />
                }
              >
                <PageButton
                  {...button}
                  variant={page === button.id ? "secondary" : "main"}
                  onClick={onPageSelect}
                />
              </Suspense>
            </Sidebar.Option>
          ))}
        </Sidebar.Options>
        <Sidebar.Summary>
          <p className="font-sm weight-md ink-muted">RESUMO</p>
          <span className="d-flex x-space-between y-center w-full">
            <p>Ausentes</p>
            <Badge variant="error">2</Badge>
          </span>
          <span className="d-flex x-space-between y-center w-full">
            <p>Com obs.</p>
            <Badge variant="warning">3</Badge>
          </span>
          <span className="d-flex x-space-between y-center w-full">
            <p>Disponíveis</p>
            <Badge variant="success">10</Badge>
          </span>
        </Sidebar.Summary>
      </Sidebar>
      <PageContent page={page}>
        {({ page }) => {
          switch (page) {
            case PAGES.KEYS:
              return <KeysPage />;
            case PAGES.DOORS:
              return <DoorsPage />;
            case PAGES.LOCKERS:
              return <ArchivesPage />;
            case PAGES.HOME_PAGE:
              return null;
            default:
              throw Error(page satisfies never);
          }
        }}
      </PageContent>
    </Layout>
  );
}

export default App;
