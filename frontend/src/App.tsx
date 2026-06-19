import { Archive, DoorClosed, Key } from "lucide-react";
import { Layout } from "./components";

function App() {
  return (
    <Layout>
      <aside>
        <div className="div">
          <span className="header">
            <Key className="icon" />
            <p>Porta Chaves</p>
          </span>
          <span className="options">
            <span className="option">
              <span className="d-flex y-center g-sm">
                <Key className="icon" />
                <p>Chaves</p>
              </span>
              <p>14</p>
            </span>
            <span className="option">
              <span className="d-flex y-center g-sm">
                <DoorClosed className="icon" />
                <p>Portas</p>
              </span>
              <p>14</p>
            </span>
            <span className="option">
              <span className="d-flex y-center g-sm">
                <Archive className="icon" />
                <p>Armários</p>
              </span>
              <p>5</p>
            </span>
          </span>
        </div>
        <div className="summary">
          <p>Resumo</p>
        </div>
      </aside>
    </Layout>
  );
}

export default App;
