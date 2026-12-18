import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BakeryFlow } from "@/components/bakery/BakeryFlow";
import "@/styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Bakery root is missing.");

createRoot(root).render(
  <StrictMode>
    <BakeryFlow />
  </StrictMode>,
);
