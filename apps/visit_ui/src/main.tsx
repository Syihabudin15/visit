import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { brand } from "./config/app";

document.documentElement.style.setProperty("--brand-primary", brand.color);
document.title = `${brand.name} | ${brand.appName}`;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

