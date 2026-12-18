import { createFileRoute } from "@tanstack/react-router";
import { BakeryFlow } from "@/components/bakery/BakeryFlow";

export const Route = createFileRoute("/bakery")({
  head: () => ({
    meta: [
      { title: "Ease & Co. — Bakery cover" },
      {
        name: "description",
        content:
          "Demo quote for Willow Bakery. Answer a few questions, review £65 then £82 a month, and complete a test payment.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Outfit:wght@600;700&display=swap",
      },
    ],
  }),
  component: BakeryPage,
});

function BakeryPage() {
  return <BakeryFlow />;
}
