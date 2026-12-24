import { useSearchParams } from "react-router-dom";
import { ContactSection } from "@/components/ContactSection";
import { SEO } from "@/components/SEO";

export default function Contact() {
  const [params] = useSearchParams();
  const subject = params.get("subject") || "";
  return (
    <>
      <SEO title="Contact" description="Call, WhatsApp or visit Chauhan Computers in Malviya Nagar, Jaipur." keywords="contact chauhan computers, laptop shop malviya nagar jaipur" />
      <ContactSection key={subject} heading="h1" title="Talk to us" subject={subject} />
    </>
  );
}
