import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/main.css";
import { PopoverProvider, DialogProvider } from "./components";

ReactDOM.createRoot(document.getElementById("app")!).render(
  <React.StrictMode>
    <DialogProvider>
      <PopoverProvider>
        <App />
      </PopoverProvider>
    </DialogProvider>
  </React.StrictMode>,
);
