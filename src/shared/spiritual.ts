export const spiritualSourcesChecked = "2026-09-29";
export const devotions = [
  {
    id: "krishna",
    name: "Sri Krishna",
    greeting: "Sri Krishna, help me act with love and a steady mind.",
    practice: "Read today's Gita reflection, then choose one kind action.",
    source: "https://krishnamatha.org/",
    sourceLabel: "Udupi Krishna Matha",
    timing: "See the Matha's current notices for darshan and seva times.",
  },
  {
    id: "ganesha",
    name: "Sri Ganesha",
    greeting: "Sri Ganesha, help me begin with clarity and patience.",
    practice:
      "Sit quietly for a minute and name the one task you want to begin.",
    source:
      "https://www.drikpanchang.com/festivals/sankashti-chaturthi-dates.html",
    sourceLabel: "Sankashti calendar",
    timing:
      "Sankashti moonrise and observance timings depend on your city and date. Check the local calendar.",
  },
  {
    id: "mookambika",
    name: "Kollur Thayi · Mookambika",
    greeting: "Kollur Thayi, guide me towards wisdom, courage and compassion.",
    practice:
      "Spend a few quiet minutes in gratitude, study or a prayer you already know.",
    source:
      "https://itms.kar.nic.in/hrcehome/index_temple.php?action=pooja_info&tid=62",
    sourceLabel: "Karnataka temple department",
    timing:
      "Published Kollur opening hours: 5:00 AM–1:30 PM and 3:00–9:00 PM IST. Confirm special-day changes before visiting.",
  },
  {
    id: "koragajja",
    name: "Swami Koragajja",
    greeting:
      "Koragajja, may I walk with honesty, gratitude and care for others.",
    practice:
      "Offer a quiet personal prayer. Follow your family or chosen kshethra's guidance for customary seva.",
    source: "https://www.koragajjakshethraurwa.com/",
    sourceLabel: "Urwa Boloor Kshethra notices",
    timing:
      "Agelu, kola and nemotsava are kshethra-specific. The notices checked were older; no upcoming local event is confirmed here.",
  },
] as const;
export const spiritualFestivals = [
  {
    date: "2026-09-29",
    end: "2026-09-29",
    name: "Sankashti Chaturthi",
    deity: "Sri Ganesha",
    note: "A day for Ganesha remembrance. Verify your city's moonrise and family observance; no fasting plan is imposed.",
    url: "https://astrologger.in/panchang/sankashti-chaturthi/september-2026",
  },
  {
    date: "2026-10-11",
    end: "2026-10-19",
    name: "Sharad Navratri",
    deity: "Devi · Kollur Thayi",
    note: "A season for Devi devotion. These are general calendar dates; Kollur's daily sevas need the temple's own confirmation.",
    url: "https://www.artofliving.org/in-en/navratri/",
  },
  {
    date: "2026-10-20",
    end: "2026-10-20",
    name: "Vijayadashami",
    deity: "Devi · learning and new beginnings",
    note: "Make time for gratitude and learning. Confirm Vidyarambham arrangements directly with Kollur if planning a visit.",
    url: "https://www.artofliving.org/in-en/navratri/",
  },
  {
    date: "2026-11-08",
    end: "2026-11-08",
    name: "Deepavali",
    deity: "Festival of lights",
    note: "Mark the day in your own family tradition. Regional observances span different days; check the Bengaluru calendar for puja timings.",
    url: "https://www.drikpanchang.com/hindu-festivals/diwali/diwali.html",
  },
];
export function festivalAwareness(date: string) {
  const today = spiritualFestivals.filter(
    (event) => event.date <= date && event.end >= date,
  );
  const upcoming = spiritualFestivals
    .filter((event) => event.date > date)
    .slice(0, 3);
  return {
    today,
    upcoming,
    coverage:
      "Selected researched dates through 8 November 2026; not a complete or live panchang.",
    needsUpdate: date > "2026-11-08",
  };
}
export function spiritualBrief(date: string) {
  const { today, upcoming, needsUpdate } = festivalAwareness(date);
  return today.length
    ? `Today: ${today.map((event) => `${event.name}. ${event.note}`).join(" ")}`
    : needsUpdate
      ? "The saved festival calendar needs updating. Check today's local panchang; HOMER has no verified dates beyond 8 November 2026."
      : `No observance is listed for today in HOMER's selected calendar; that does not mean there are no festivals. ${upcoming[0] ? `Next saved date: ${upcoming[0].name}, ${upcoming[0].date}.` : "Check the local panchang for other observances."}`;
}
export function panchangLink(date: string) {
  const [year, month, day] = date.split("-");
  return `https://www.drikpanchang.com/panchang/day-panchang.html?date=${day}%2F${month}%2F${year}&geoname-id=1277333`;
}
