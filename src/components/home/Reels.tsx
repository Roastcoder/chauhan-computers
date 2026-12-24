import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Play } from "lucide-react";
import { api, API_BASE } from "@/integrations/supabase/client";

const PROFILE = "chauhancomputersofficial";
const POSTED = ["DhVc3nKyuPX", "DhUquY8y2Y3", "DhQYHwoSwwc", "DhN5FKfyxlM", "DhKXxkpNnWp", "DhJsIGnymW4"];
const saved = import.meta.glob<string>("@/assets/reels/*.webp", { eager: true, import: "default" });
const savedCover = (id: string) => Object.entries(saved).find(([path]) => path.endsWith(`/${id}.webp`))?.[1];

interface Reel {
  id: string;
  caption: string;
}

/** Shown until the server answers, or if Instagram can't be reached. */
const FALLBACK: Reel[] = POSTED.map((id) => ({ id, caption: "" }));

function useReels(): Reel[] {
  const { data } = useQuery({
    queryKey: ["reels"],
    queryFn: async () => (await api.get("/reels")) as Reel[],
    staleTime: 5 * 60_000,
    retry: false,
  });
  return data?.length ? data : FALLBACK;
}

/** The caption without hashtags and emoji, for screen readers. */
const plain = (caption: string) => caption.replace(/#\S+/g, "").replace(/[^\p{L}\p{N}\p{P}\s₹+|]/gu, "").replace(/\s+/g, " ").trim().slice(0, 100);

/** The newest reels as full-height covers. Tapping one opens it on Instagram. */
export function Reels() {
  const reels = useReels();
  return (
    <div className="mt-12">
      <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-4 lg:px-0" aria-label="Our latest Instagram reels">
        {reels.map((reel, i) => (
          <li key={reel.id} className="w-[58vw] max-w-[240px] shrink-0 snap-start lg:w-auto lg:max-w-none">
            <a href={`https://www.instagram.com/reel/${reel.id}/`} target="_blank" rel="noopener noreferrer"
              aria-label={`${plain(reel.caption) || `Reel ${i + 1}`}, watch on Instagram`}
              className="group relative block aspect-[9/16] overflow-hidden rounded-lg bg-ink">
              <img src={savedCover(reel.id) || `${API_BASE}/reels/${reel.id}/cover`} alt="" loading="lazy" decoding="async" width={540} height={960}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
              <span className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink" aria-hidden="true"><Play className="ml-0.5 h-[18px] w-[18px] fill-current" /></span>
            </a>
          </li>
        ))}
      </ul>
      <a href={`https://www.instagram.com/${PROFILE}/reels/`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-1 text-lg font-medium underline-offset-4 hover:underline">
        More on Instagram <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );
}
