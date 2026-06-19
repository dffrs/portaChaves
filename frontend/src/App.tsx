import { useState } from "react";
import { Button, Card, Layout, Nav } from "./components";
import { CirclePlus, Search } from "lucide-react";

function App() {
  const [active, setActive] = useState<"button 1" | "button 2" | null>(
    () => null,
  );

  // NOTE: Just a test...
  const onClick: React.MouseEventHandler<HTMLButtonElement> = (ev) => {
    const target = ev.currentTarget;

    const active =
      target.id === "1" ? "button 1" : target.id === "2" ? "button 2" : null;

    setActive(active);
  };

  return (
    <Layout>
      <Card className="slideIn">Main Content</Card>
      <Nav className="slideIn">
        <Button
          id="1"
          variant={active === "button 1" ? "secondary" : "main"}
          onClick={onClick}
        >
          <CirclePlus />
          Adicionar
        </Button>
        <Button
          id="2"
          variant={active === "button 2" ? "secondary" : "main"}
          onClick={onClick}
        >
          <Search />
          Procurar
        </Button>
      </Nav>
    </Layout>
  );
}

export default App;
