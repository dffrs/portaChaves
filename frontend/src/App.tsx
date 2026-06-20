import { Archive, DoorClosed, Key } from "lucide-react";
import { Badge, Button, Layout, Sidebar } from "./components";
import { type Pages, PAGES } from "./util";
import { useState } from "react";
import { PageContent } from "./pages";
import { ArchivesPage } from "./pages/archives-page";
import { DoorsPage } from "./pages/doors-page";
import { KeysPage } from "./pages/keys-page";

const pageButtons = [
  {
    id: PAGES.KEYS,
    name: "Chaves",
    quantity: 14,
    Icon: Key,
  },
  {
    id: PAGES.DOORS,
    name: "Portas",
    quantity: 14,
    Icon: DoorClosed,
  },
  {
    id: PAGES.LOCKERS,
    name: "Armários",
    quantity: 5,
    Icon: Archive,
  },
];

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
          {pageButtons.map(({ id, name, quantity, Icon }) => (
            <Sidebar.Option key={id}>
              <Button
                id={id}
                variant={id === page ? "secondary" : "main"}
                className="w-full"
                onClick={onPageSelect}
              >
                <span className="d-flex y-center g-md">
                  <Icon className="ink-muted borr-md" />
                  <p>{name}</p>
                </span>
                <Badge variant="neutral">
                  <p>{quantity}</p>
                </Badge>
              </Button>
            </Sidebar.Option>
          ))}
        </Sidebar.Options>
        <Sidebar.Summary>
          <p
            style={{
              fontSize: "0.75rem",
              fontWeight: "800",
              color: "var(--color-ink-muted)",
            }}
          >
            RESUMO
          </p>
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
              return <KeysPage></KeysPage>;
            case PAGES.DOORS:
              return <DoorsPage></DoorsPage>;
            case PAGES.LOCKERS:
              return <ArchivesPage></ArchivesPage>;
            case PAGES.HOME_PAGE:
              return <></>;
            default:
              throw Error(page satisfies never);
          }
        }}
      </PageContent>
    </Layout>
  );
}

export default App;
