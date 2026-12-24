export interface Job {
  title: string;
  location: string;
  type: string;
  description: string;
}

/** Shown on the careers page until openings are saved in Admin > Careers. */
export const fallbackOpenings: Job[] = [
  { title: "Sales Executive", location: "In-Store", type: "Full-time", description: "Help customers find the right computer. You speak clearly and enjoy talking to people." },
  { title: "Hardware Technician", location: "Service Center", type: "Full-time", description: "Diagnose and repair laptops, desktops and printers. 2+ years of experience required." },
  { title: "CCTV Installation Engineer", location: "Field", type: "Full-time", description: "Install and configure CCTV systems for homes and businesses." },
  { title: "Digital Marketing Specialist", location: "Remote", type: "Part-time", description: "Run our website, social media and advertising." },
];
