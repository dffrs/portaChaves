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
import {
  FloorsPage,
  PageContent,
  ArchivesPage,
  DoorsPage,
  KeysPage,
  ZonesPage,
} from "./pages";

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
        {({ page, ...rest }) => {
          switch (page) {
            case PAGES.KEYS:
              return <KeysPage {...rest} />;
            case PAGES.DOORS:
              return <DoorsPage {...rest} />;
            case PAGES.FLOORS:
              return <FloorsPage {...rest} />;
            case PAGES.ZONES:
              return <ZonesPage {...rest} />;
            case PAGES.LOCKERS:
              return <ArchivesPage {...rest} />;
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
