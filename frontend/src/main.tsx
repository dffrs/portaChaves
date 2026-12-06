import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/main.css";
import { PopoverProvider, DialogProvider, ToastProvider } from "./components";

ReactDOM.createRoot(document.getElementById("app")!).render(
  <React.StrictMode>
    <ToastProvider>
      <DialogProvider>
        <PopoverProvider>
          <App />
        </PopoverProvider>
      </DialogProvider>
    </ToastProvider>
  </React.StrictMode>,
);
