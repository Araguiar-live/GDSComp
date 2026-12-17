import { useEffect, useRef } from "react";
import ellipseA from "@/assets/bakery/pace/ellipse-a.svg";
import ellipseB from "@/assets/bakery/pace/ellipse-b.svg";
import ellipseC from "@/assets/bakery/pace/ellipse-c.svg";
import ellipseD from "@/assets/bakery/pace/ellipse-d.svg";
import rabbit from "@/assets/bakery/pace/rabbit.svg";
import rabbitLine from "@/assets/bakery/pace/rabbit-line.svg";
import sparkA from "@/assets/bakery/pace/spark-a.svg";
import sparkB from "@/assets/bakery/pace/spark-b.svg";
import strokeA from "@/assets/bakery/pace/stroke-a.svg";
import strokeB from "@/assets/bakery/pace/stroke-b.svg";
import strokeC from "@/assets/bakery/pace/stroke-c.svg";
import strokeD from "@/assets/bakery/pace/stroke-d.svg";
import strokeE from "@/assets/bakery/pace/stroke-e.svg";

const BANNER_WIDTH = 1040;
const BANNER_HEIGHT = 260;

export function EaseBanner() {
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = board.current;
    const host = node?.parentElement;
    if (!node || !host) return;
    const apply = () => {
      node.style.transform = `scale(${host.clientWidth / BANNER_WIDTH})`;
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className="relative hidden w-full overflow-hidden rounded-3xl border border-[#cfdfda] bg-[#b0e7d7] sm:block"
      style={{ aspectRatio: `${BANNER_WIDTH} / ${BANNER_HEIGHT}` }}
    >
      <div ref={board} className="absolute top-0 left-0 h-[260px] w-[1040px] origin-top-left">
      <img src={ellipseA} alt="" width={485} height={365} className="pointer-events-none absolute left-[61px] top-[-193px] max-w-none" />
      <img src={ellipseB} alt="" width={485} height={365} className="pointer-events-none absolute left-[1333px] top-[87px] max-w-none -scale-y-100 rotate-180" />
      <img src={ellipseC} alt="" width={495} height={374} className="pointer-events-none absolute left-[1342px] top-[113px] max-w-none -scale-y-100 rotate-180" />
      <img src={ellipseD} alt="" width={346} height={260} className="pointer-events-none absolute left-[104px] top-[246px] max-w-none -scale-y-100 rotate-180" />
      <img src={strokeD} alt="" width={472} height={185} className="pointer-events-none absolute left-[-30px] top-[198px] max-w-none" />
      <img src={strokeE} alt="" width={472} height={185} className="pointer-events-none absolute left-[-30px] top-[185px] max-w-none" />
      <img src={strokeA} alt="" width={246} height={160} className="pointer-events-none absolute left-[676px] top-6 max-w-none" />
      <img src={strokeB} alt="" width={241} height={157} className="pointer-events-none absolute left-[680px] top-8 max-w-none" />
      <div className="pointer-events-none absolute left-[1064px] top-[-165px] flex h-[429px] w-[457px] items-center justify-center">
        <img src={strokeC} alt="" width={465} height={177} className="max-w-none -scale-y-100 -rotate-[41deg]" />
      </div>
      <div className="pointer-events-none absolute left-[1014px] top-[46px] flex h-[101px] w-[100px] items-center justify-center">
        <img src={sparkA} alt="" width={93} height={56} className="max-w-none -rotate-[46deg]" />
      </div>
      <div className="pointer-events-none absolute left-[1012px] top-[46px] flex h-[101px] w-[100px] items-center justify-center">
        <img src={sparkB} alt="" width={91} height={54} className="max-w-none -rotate-[46deg]" />
      </div>
      <div className="bunny-hop absolute top-[50px] right-[11.5rem] z-10 h-[195px] w-[207px]">
        <img src={rabbit} alt="" width={205} height={194} className="absolute top-0 left-0 max-w-none" />
        <img src={rabbitLine} alt="" width={207} height={195} className="absolute top-0 left-[3px] max-w-none" />
      </div>
      <div className="relative z-10 flex max-w-[560px] flex-col gap-2 p-6">
        <p className="text-[36px] leading-none font-bold text-[#000520]">Feel at ease...</p>
        <p className="text-[48px] leading-none font-bold text-[#000520]">
          Bakery cover, without the broker runaround.
        </p>
      </div>
      </div>
    </section>
  );
}
