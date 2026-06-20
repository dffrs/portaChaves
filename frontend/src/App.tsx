import { Archive, DoorClosed, Key } from "lucide-react";
import { Badge, Button, Layout, Sidebar } from "./components";
import { useState } from "react";

const PAGES = {
  HOME_PAGE: "home",
  KEYS: "keys",
  DOORS: "doors",
  LOCKERS: "lockers",
} as const;
type Pages = (typeof PAGES)[keyof typeof PAGES];

function App() {
  const [page, setPage] = useState<Pages>(() => PAGES.HOME_PAGE);

  const onPageSelect: React.MouseEventHandler<HTMLButtonElement> = ({
    currentTarget,
  }) => {
    const id = currentTarget.id as Pages;

    setPage(id);
  };

  return (
    <Layout>
      <Sidebar>
        <Sidebar.Header>
          <Key className="logo" />
          <p>Porta Chaves</p>
        </Sidebar.Header>
        <Sidebar.Options>
          <Sidebar.Option>
            <Button
              id={PAGES.KEYS}
              variant="main"
              className="w-full"
              onClick={onPageSelect}
            >
              <span className="d-flex y-center g-md">
                <Key className="ink-muted borr-md" />
                <p>Chaves</p>
              </span>
              <Badge variant="neutral">
                <p>14</p>
              </Badge>
            </Button>
          </Sidebar.Option>
          <Sidebar.Option>
            <Button
              id={PAGES.DOORS}
              variant="main"
              className="w-full"
              onClick={onPageSelect}
            >
              <span className="d-flex y-center g-md">
                <DoorClosed className="ink-muted borr-md" />
                <p>Portas</p>
              </span>
              <Badge variant="neutral">
                <p>14</p>
              </Badge>
            </Button>
          </Sidebar.Option>
          <Sidebar.Option>
            <Button
              id={PAGES.LOCKERS}
              variant="main"
              className="w-full"
              onClick={onPageSelect}
            >
              <span className="d-flex y-center g-md">
                <Archive className="ink-muted borr-md" />
                <p>Armários</p>
              </span>
              <Badge variant="neutral">
                <p>5</p>
              </Badge>
            </Button>
          </Sidebar.Option>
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
    </Layout>
  );
}

export default App;
