import { useLocation } from "react-router-dom";
import { WhatsAppIcon } from "@/components/icons";
import { useStoreInfo } from "@/hooks/use-store-info";
import { whatsappHref } from "@/lib/format";

/** Pages that already have their own sticky action at the bottom of a phone screen. */
const HAS_STICKY_ACTION = /^\/(product\/|cart|checkout)/;

export function WhatsAppButton() {
  const { whatsapp } = useStoreInfo();
  const { pathname } = useLocation();
  return (
    <a
      href={whatsappHref(whatsapp, "Hi, I'd like to ask about a product.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`fixed bottom-5 right-5 z-40 h-14 w-14 items-center justify-center rounded-full bg-[#0b7a43] text-white shadow-elevated transition-colors hover:bg-[#09663a] ${
        HAS_STICKY_ACTION.test(pathname) ? "hidden lg:flex" : "flex"
      }`}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
