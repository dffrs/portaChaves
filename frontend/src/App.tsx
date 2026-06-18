import { Layout, Nav } from "./components";

function App() {
  return (
    <Layout>
      <div className="d-flex w-full h-full x-center y-center">main content</div>
      <Nav>
        <button>button 1</button>
        <button>button 2</button>
      </Nav>
    </Layout>
  );
}

export default App;
