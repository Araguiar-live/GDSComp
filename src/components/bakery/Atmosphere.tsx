import { useEffect } from "react";

const grain =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='linear' slope='0.7'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

export function Atmosphere() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const still = () => reduce.matches || coarse.matches;
    let x = window.innerWidth * 0.62;
    let y = window.innerHeight * 0.28;
    let tx = x;
    let ty = y;
    let frame = 0;

    const paint = () => {
      root.style.setProperty("--mx", `${x}px`);
      root.style.setProperty("--my", `${y}px`);
    };

    const tick = () => {
      x += (tx - x) * 0.045;
      y += (ty - y) * 0.045;
      paint();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (still()) return;
      tx = event.clientX;
      ty = event.clientY;
    };

    paint();
    if (!still()) frame = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      root.style.removeProperty("--mx");
      root.style.removeProperty("--my");
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(rgba(207,223,218,0.85) 0.5px, transparent 0.65px)",
            "linear-gradient(rgba(207,223,218,0.28) 1px, transparent 1px)",
            "linear-gradient(90deg, rgba(207,223,218,0.28) 1px, transparent 1px)",
          ].join(","),
          backgroundSize: "9px 9px, 28px 28px, 28px 28px",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            "radial-gradient(1200px 860px at var(--mx, 62vw) var(--my, 28vh), rgba(217,244,236,0.55), rgba(217,244,236,0.16) 38%, transparent 72%)",
            "radial-gradient(680px 520px at 8% 100%, rgba(176,231,215,0.28), transparent 60%)",
            "radial-gradient(520px 420px at 100% 0%, rgba(0,7,41,0.035), transparent 58%)",
          ].join(","),
        }}
      />
      <div className="bakery-sweep pointer-events-none absolute inset-0" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-soft-light"
        style={{ backgroundImage: grain, backgroundSize: "128px 128px" }}
      />
    </div>
  );
}
