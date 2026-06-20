import { Archive, DoorClosed, Key } from "lucide-react";
import { Button, Layout } from "./components";

function App() {
  return (
    <Layout>
      <aside>
        <div className="div">
          <span className="header">
            <Key className="logo" />
            <p>Porta Chaves</p>
          </span>
          <span className="options">
            <Button variant="main" className="w-full">
              <span className="d-flex y-center g-md">
                <Key className="ink-muted borr-md" />
                <p>Chaves</p>
              </span>
              <p className="p-sm base-dim borr-md" style={{ minWidth: "4ch" }}>
                14
              </p>
            </Button>
            <Button variant="main" className="w-full">
              <span className="d-flex y-center g-md">
                <DoorClosed className="ink-muted borr-md" />
                <p>Portas</p>
              </span>
              <p className="p-sm base-dim borr-md" style={{ minWidth: "4ch" }}>
                14
              </p>
            </Button>
            <Button variant="main" className="w-full">
              <span className="d-flex y-center g-md">
                <Archive className="ink-muted borr-md" />
                <p>Armários</p>
              </span>
              <p className="p-sm base-dim borr-md" style={{ minWidth: "4ch" }}>
                5
              </p>
            </Button>
          </span>
        </div>
        <div className="summary">
          <p className="title">RESUMO</p>
          <span className="d-flex x-space-between y-center w-full">
            <p>Ausentes</p>
            <p style={{ color: "red" }}>2</p>
          </span>
          <span className="d-flex x-space-between y-center w-full">
            <p>Com obs.</p>
            <p style={{ color: "orange" }}>3</p>
          </span>
          <span className="d-flex x-space-between y-center w-full">
            <p>Disponíveis</p>
            <p style={{ color: "green" }}>10</p>
          </span>
        </div>
      </aside>
    </Layout>
  );
}

export default App;
