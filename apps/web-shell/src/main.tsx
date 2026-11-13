import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "virtual:uno.css";
import "./global.css";
// The fixture web app, rendered as-is — the web half of the 1:1 contract.
import App from "../../fixture-web/src/App";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
