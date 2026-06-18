import { Button, Layout, Nav } from "./components";

function App() {
  return (
    <Layout>
      <div className="d-flex w-full h-full x-center y-center">main content</div>
      <Nav>
        <Button variant="main" disabled>
          button 1
        </Button>
        <Button variant="secondary">button 2</Button>
      </Nav>
    </Layout>
  );
}

export default App;
