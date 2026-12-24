import { Link } from "react-router-dom";
import { usePublicSetting } from "@/hooks/use-store-info";
import { SEO } from "@/components/SEO";
import { PageHero, StoreEmpty } from "@/components/store/layout";
import { Button } from "@/components/ui/button";

interface Job {
  title: string;
  location: string;
  type: string;
  description: string;
  visible?: boolean;
}

const fallbackOpenings: Job[] = [
  { title: "Sales Executive", location: "In-Store", type: "Full-time", description: "Help customers find the right computer. You speak clearly and enjoy talking to people." },
  { title: "Hardware Technician", location: "Service Center", type: "Full-time", description: "Diagnose and repair laptops, desktops and printers. 2+ years of experience required." },
  { title: "CCTV Installation Engineer", location: "Field", type: "Full-time", description: "Install and configure CCTV systems for homes and businesses." },
  { title: "Digital Marketing Specialist", location: "Remote", type: "Part-time", description: "Run our website, social media and advertising." },
];

export default function Careers() {
  const saved = usePublicSetting<Job[]>("careers_config", []);
  const openings = saved.length ? saved.filter((j) => j.visible) : fallbackOpenings;

  return (
    <>
      <SEO title="Careers" description="Job openings at Chauhan Computers, Jaipur, in sales, hardware repair and more." keywords="careers jaipur, tech jobs jaipur, laptop technician jobs, IT sales jobs jaipur" />
      <PageHero title="Work with us" intro="If one of these sounds like you, write to us. Say which job, and what you have worked on." />
      <div data-chapter className="bg-white">
        {openings.length ? (
          openings.map((job, i) => (
            <section key={`${job.title}-${i}`} className={i % 2 ? "bg-canvas" : "bg-white"}>
              <div className="wrap grid gap-4 py-10 lg:grid-cols-12 lg:gap-6 lg:py-14">
                <div className="lg:col-span-5">
                  <h2 className="text-3xl font-semibold leading-tight lg:text-4xl">{job.title}</h2>
                  <p className="mt-2 text-lg text-muted-foreground">{[job.type, job.location].filter(Boolean).join(", ")}</p>
                </div>
                <p className="max-w-[52ch] text-lg leading-relaxed lg:col-span-5">{job.description}</p>
                <div className="lg:col-span-2 lg:text-right">
                  <Button asChild size="lg"><Link to={`/contact?subject=${encodeURIComponent(`Job: ${job.title}`)}`} aria-label={`Apply for ${job.title}`}>Apply</Link></Button>
                </div>
              </div>
            </section>
          ))
        ) : (
          <StoreEmpty title="No openings right now" text="You can still write to us and we'll keep your details."><Button asChild><Link to="/contact?subject=Job%20enquiry">Write to us</Link></Button></StoreEmpty>
        )}
      </div>
    </>
  );
}
