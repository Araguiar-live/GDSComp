import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BakeryFlow } from "../../src/components/bakery/BakeryFlow";
import "../../src/styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Bakery root is missing.");

createRoot(root).render(
  <StrictMode>
    <BakeryFlow />
  </StrictMode>,
);
