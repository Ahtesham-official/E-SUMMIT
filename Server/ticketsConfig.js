const DEFAULT_WIDGET_URL =
  process.env.KONFHUB_DEFAULT_WIDGET_URL ||
  "https://konfhub.com/widget/id/38580027-52e6-43dc-b984-7b86d3a7b56c";

const resolveWidgetUrl = (envValue, fallbackUrl) => {
  const trimmed = typeof envValue === "string" ? envValue.trim() : "";
  return trimmed || fallbackUrl || DEFAULT_WIDGET_URL;
};

const tickets = [
  {
    slug: "tcet-student-pass",
    name: "TCET Student Pass",
    price: 0,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_TCET_TICKET_ID || "122834|1;",
    requiresStudentVerification: false,
    tag: "Exclusive",
    shortDescription: "Complimentary all-access pass for verified TCET Mumbai students.",
    description:
      "Exclusive complimentary pass reserved strictly for active students of Thakur College of Engineering and Technology (TCET). Grants seamless entry to keynote auditoriums, startup exhibitions, and technical tracks across both event days.",
    inclusions: [
      "Access to Day 1 & Day 2 Keynotes & Founder Talks",
      "Entry to Startup Expo & Innovation Booths",
      "Interactive Q&A access with industry leaders",
      "Official E-Summit '27 Digital Certificate of Participation",
      "Complimentary Delegate Kit & Badge at TCET desk",
    ],
    eligibility: {
      tcetOnly: true,
      studentVerification: false,
      note: "Requires authenticated @tcetmumbai.in student account.",
    },
  },
  {
    slug: "delegate-pass-student",
    name: "Student Delegate Pass",
    price: 399,
    originalPrice: 799,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_DELEGATE_STUDENT_TICKET_ID || "128723|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_DELEGATE_STUDENT_WIDGET_URL,
      "https://konfhub.com/widget/id/48555afa-a13f-474f-922e-ca8f44cc41d2"
    ),
    requiresStudentVerification: true,
    tag: "Student Discounted",
    shortDescription: "Subsidized 2-day conference pass for verified college students.",
    description:
      "Designed for aspiring technologists, builders, and student entrepreneurs from recognized institutions. Experience high-impact keynotes, panel debates, and the startup expo at an exclusive student rate.",
    inclusions: [
      "Full 2-day conference badge & delegate materials",
      "Access to all Keynotes, Panel Debates & Ecosystem Tracks",
      "Entry to the Startup Expo showcase arena",
      "Networking lounge access with fellow student innovators",
      "Official E-Summit '27 Digital Certificate of Participation",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: true,
      note: "Requires active student verification (college email or ID card).",
    },
  },
  {
    slug: "founder-pass-student",
    name: "Student Founder Pass",
    price: 649,
    originalPrice: 1299,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_FOUNDER_STUDENT_TICKET_ID || "128724|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_FOUNDER_STUDENT_WIDGET_URL,
      "https://konfhub.com/widget/id/fcece28c-fd9a-4463-8bdb-92cc9794ac1b"
    ),
    requiresStudentVerification: true,
    tag: "Popular • Student",
    shortDescription: "Student founder access to roundtables, investors & operators.",
    description:
      "All benefits of Delegate Pass. Tailored for student founders, campus builders, and early-stage student operators. Unlock curated founder roundtables, breakout sessions, and direct networking with active seed and angel investors.",
    inclusions: [
      "Exclusive Founder Roundtable & Closed-door sessions",
      "Speed-networking mixer with Angel Investors & VCs",
      "Access to Startup Expo & Product Demo arenas",
      "E-Summit '27 Student Founder Directory listing",
      "Premium Student Founder welcome kit",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: true,
      note: "Requires active student verification (college email or ID card).",
    },
  },
  {
    slug: "delegate-pass",
    name: "Delegate Pass",
    price: 799,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_DELEGATE_TICKET_ID || "124537|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_DELEGATE_WIDGET_URL,
      "https://konfhub.com/widget/id/6b731067-4aae-4b83-9d8d-2309123eeee3"
    ),
    requiresStudentVerification: false,
    tag: "Professional",
    shortDescription: "Comprehensive conference access for professionals & builders.",
    description:
      "For professionals, corporate delegates, and domain specialists looking to gain strategic market intelligence and build lasting connections across the entrepreneurial ecosystem.",
    inclusions: [
      "Full 2-day conference badge & delegate materials",
      "Access to all Keynotes, Panel Debates & Ecosystem Tracks",
      "Exclusive networking arena with corporate partners & investors",
      "Priority seating in keynote halls",
      "Delegate lounge access with refreshments",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: false,
      note: "Open to all professionals and industry delegates.",
    },
  },
  {
    slug: "founders-pass",
    name: "Founder Pass",
    price: 1299,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_FOUNDER_TICKET_ID || "122833|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_FOUNDER_WIDGET_URL,
      "https://konfhub.com/widget/id/c364d3d5-2830-4b96-b725-4596c1371264"
    ),
    requiresStudentVerification: false,
    tag: "Founder Special",
    shortDescription: "Curated networking with top founders, angels & operators.",
    description:
      "All benefits of Delegate Pass. Tailored specifically for startup founders, co-founders, and early-stage operators. Unlock curated founder-only roundtables, closed-door breakout sessions, and direct access to active seed and angel investors.",
    inclusions: [
      "Exclusive Founder Roundtable & Closed-door sessions",
      "Speed-networking mixer with Angel Investors & VCs",
      "E-Summit '27 Founder Directory listing",
      "Access to VIP Networking Luncheon on Day 2",
      "Premium Founder Delegate welcome kit",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: false,
      note: "Designed for startup founders and early operators.",
    },
  },
  {
    slug: "inner-circle-pass-student",
    name: "Student Inner Circle Pass",
    price: 1499,
    originalPrice: 2499,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_INNER_CIRCLE_STUDENT_TICKET_ID || "128725|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_INNER_CIRCLE_STUDENT_WIDGET_URL,
      "https://konfhub.com/widget/id/e9f375e3-31e2-4af2-b9a4-e5adf8efc6a4"
    ),
    requiresStudentVerification: true,
    tag: "All-Access • Student",
    shortDescription: "All-access student pass with speaker lounge & executive mixers.",
    description:
      "All benefits of Founder Pass. Experience E-Summit '27 with unrestricted access at a verified student rate. Join top speakers, thought leaders, and event patrons in private lounges and high-level networking mixers.",
    inclusions: [
      "Unrestricted access to all event zones, workshops & panels",
      "Green room & Speaker Lounge access privileges",
      "Invitation to the Executive Networking Mixer",
      "Dedicated concierge check-in at registration",
      "Exclusive E-Summit '27 Merch Hamper",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: true,
      note: "Requires active student verification (college email or ID card).",
    },
  },
  {
    slug: "inner-circle-pass",
    name: "Inner Circle Pass",
    price: 2499,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_INNER_CIRCLE_TICKET_ID || "124538|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_INNER_CIRCLE_WIDGET_URL,
      "https://konfhub.com/widget/id/04ed7457-78e2-44aa-84c1-bc35adfd012a"
    ),
    requiresStudentVerification: false,
    tag: "All-Access",
    shortDescription: "All-access pass with speaker lounge & curated dinners.",
    description:
      "All benefits of Founder Pass. Experience E-Summit '27 with complete unfettered access. Join top speakers, thought leaders, and event patrons in private lounges and high-level networking dinners.",
    inclusions: [
      "Unrestricted access to all event zones, workshops & panels",
      "Green room & Speaker Lounge access privileges",
      "Invitation to the private Executive Networking Mixer",
      "Dedicated concierge check-in at registration",
      "Exclusive E-Summit '27 Executive Merch Hamper",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: false,
      note: "Full access badge open to all attendees.",
    },
  },
  {
    slug: "vip-pass",
    name: "VIP Pass",
    price: 4999,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_VIP_TICKET_ID || "124542|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_VIP_WIDGET_URL,
      "https://konfhub.com/widget/id/0a0392c4-d86a-42f9-82cd-989e3c96b726"
    ),
    requiresStudentVerification: false,
    tag: "VIP Executive",
    shortDescription: "VIP seating, exclusive lounge, valet & private banquet.",
    description:
      "The ultimate premium summit experience. Enjoy front-row keynote seating, access to VIP private suites, complimentary gourmet hospitality, and personal networking with keynote headliners.",
    inclusions: [
      "Front-row reserved seating across all auditoriums",
      "Unlimited VIP Lounge & Executive Suite access",
      "Complimentary invitation to the E-Summit Gala Banquet",
      "Priority VIP fast-track entry & reserved valet parking",
      "Commemorative VIP Memento & Luxury Hamper",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: false,
      note: "VIP Pass open to all distinguished patrons.",
    },
  },
  {
    slug: "exhibitors-pass",
    name: "Exhibitor Pass",
    price: 5999,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_EXHIBITOR_TICKET_ID || "122832|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_EXHIBITOR_WIDGET_URL,
      "https://konfhub.com/widget/id/07434fa6-f817-4c79-b010-6894ff955165"
    ),
    requiresStudentVerification: false,
    tag: "Exhibitor Booth",
    shortDescription: "Prime exhibitor booth space, power & branding across 2 days.",
    description:
      "Showcase your brand, hire top talent, and acquire high-intent users with a dedicated physical exhibition pavilion in the main convention concourse.",
    inclusions: [
      "Dedicated 6x6 ft branded exhibition booth with table & power",
      "Banner placements across the exhibition arena",
      "4 Exhibitor passes with full conference access",
      "Listing in official event map & digital app directory",
      "Opportunity to distribute promotional collateral in delegate kits",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: false,
      note: "Open to companies, brands, and service providers.",
    },
  },
  {
    slug: "open-stage-pass",
    name: "Open Stage Pass",
    price: 14999,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_OPEN_STAGE_TICKET_ID || "128726|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_OPEN_STAGE_WIDGET_URL,
      "https://konfhub.com/widget/id/d4483c63-c82f-4ff9-b98a-77cf9808f460"
    ),
    requiresStudentVerification: false,
    tag: "Stage Pitch • Pro",
    shortDescription: "Flagship live main-stage pitching slot for startups & ventures.",
    description:
      "The flagship pitching opportunity for startups, growth-stage ventures, and entrepreneurs. Take the main stage before a grand jury of venture capitalists and angel syndicates, showcase market traction, and pitch for strategic capital.",
    inclusions: [
      "Guaranteed Main Stage Pitch slot with Live Jury Q&A",
      "One-on-one VC speed meeting sessions post-pitch",
      "4 Full Delegate passes for core founding team members",
      "Extensive press & social media coverage feature",
      "Full VIP Lounge & Networking Dinner access",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: false,
      note: "Open to startups, ventures, and founding teams.",
    },
  },
  {
    slug: "brand-promotion-pass",
    name: "Brand Promotion Pass",
    price: 18000,
    currency: "INR",
    konfhubTicketId: process.env.KONFHUB_BRAND_PROMOTION_TICKET_ID || "128727|1;",
    konfhubWidgetUrl: resolveWidgetUrl(
      process.env.KONFHUB_BRAND_PROMOTION_WIDGET_URL,
      "https://konfhub.com/widget/id/ea84fb23-ce65-4d80-98d5-a47af5fa7ce0"
    ),
    requiresStudentVerification: false,
    tag: "Brand Partner",
    shortDescription: "All benefits of VIP pass, brand promotion, 6x4 stall & product launch.",
    description:
      "Deliverables: All benefits of VIP pass, Brand promotion, Premium startup stall (6x4), and Product launch opportunity.",
    inclusions: [
      "All benefits of VIP pass",
      "Brand promotion",
      'Premium startup stall (4x4x7)',
      "Product launch opportunity",
    ],
    eligibility: {
      tcetOnly: false,
      studentVerification: false,
      note: "Open to brands, startups, and sponsors.",
    },
  },
];

export { tickets };
export default tickets;
