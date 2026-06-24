import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/main.css";
import { PopoverProvider } from "./components";

ReactDOM.createRoot(document.getElementById("app")!).render(
  <React.StrictMode>
    <PopoverProvider>
      <App />
    </PopoverProvider>
  </React.StrictMode>,
);
