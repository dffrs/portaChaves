import { useState } from "react";
import { Button, Layout, Nav } from "./components";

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
      <div className="d-flex w-full h-full x-center y-center base-muted borr-lg bor-base-deep bor-sm shadow-md">
        main content
      </div>
      <Nav>
        <Button
          id="1"
          variant={active === "button 1" ? "secondary" : "main"}
          onClick={onClick}
        >
          button 1
        </Button>
        <Button
          id="2"
          variant={active === "button 2" ? "secondary" : "main"}
          onClick={onClick}
        >
          button 2
        </Button>
      </Nav>
    </Layout>
  );
}

export default App;
