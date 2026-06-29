import { Key } from "lucide-react";
import {
  Layout,
  PAGE_BUTTONS,
  PageButton,
  PageButtonFallback,
  PageSummary,
  PageSummaryFallback,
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
          <Suspense fallback={<PageSummaryFallback />}>
            <PageSummary />
          </Suspense>
        </Sidebar.Summary>
      </Sidebar>
      <PageContent page={page}>
        {({ page, filter }) => {
          switch (page) {
            case PAGES.KEYS:
              return <KeysPage filter={filter} />;
            case PAGES.DOORS:
              return <DoorsPage filter={filter} />;
            case PAGES.LOCKERS:
              return <ArchivesPage filter={filter} />;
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
