import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";

// The standalone single-file build uses hash routes so it works from file://
const Router = import.meta.env.MODE === "single" ? HashRouter : BrowserRouter;
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import "./styles/index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Router>
      <AuthProvider><App /></AuthProvider>
    </Router>
  </React.StrictMode>
);
