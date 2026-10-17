export const annotationLeads = [
  {
    name: "CrowdGen · Project Coffee",
    url: "https://crowdgen.com/coffee-en-in/",
    detail:
      "India · English · image tagging and video reactions. Advertised $2/hour; qualification required. Check the current application before committing.",
  },
  {
    name: "TELUS Digital · India AI Community",
    url: "https://jobs.telusdigital.com/search/cfm3/english/jobs/in/country/india?ns_category=artificial-intelligence",
    detail:
      "Look for assessor, rater and annotation roles. Country, language and assessment requirements vary by listing.",
  },
  {
    name: "Outlier · Kannada AI training",
    url: "https://outlier.ai/languages/kn-in",
    detail:
      "India · only if you read and write Kannada fluently. Advertised up to $7.50/hour; actual rates and task availability vary.",
  },
];
export const reflections = [
  {
    verse: "2.47",
    sanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।",
    meaning:
      "Give your attention to the action you can take; its outcome is not entirely yours to control.",
    practice:
      "Cook one nourishing meal and take one walk. Let consistency be today's success.",
  },
  {
    verse: "2.48",
    sanskrit: "योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय।",
    meaning:
      "Act with steadiness, loosening your attachment to success and failure.",
    practice:
      "A difficult day is a reason to simplify your next step, not abandon it.",
  },
  {
    verse: "6.5",
    sanskrit: "उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।",
    meaning:
      "Use your own effort to support yourself rather than pull yourself down.",
    practice:
      "Speak to yourself firmly and kindly. Choose one useful action now.",
  },
  {
    verse: "6.17",
    sanskrit: "युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु।",
    meaning:
      "Balance in food, activity, work and rest supports a steadier life.",
    practice: "Make room for sleep and adequate food as well as exercise.",
  },
  {
    verse: "6.26",
    sanskrit: "यतो यतो निश्चरति मनश्चञ्चलमस्थिरम्।",
    meaning: "When the restless mind wanders, patiently bring it back.",
    practice: "Return to the next small task, as many times as needed.",
  },
  {
    verse: "2.50",
    sanskrit: "योगः कर्मसु कौशलम्।",
    meaning: "Yoga includes skill and care in action.",
    practice:
      "Read one job's requirements carefully and make one thoughtful application.",
  },
  {
    verse: "3.19",
    sanskrit: "तस्मादसक्तः सततं कार्यं कर्म समाचर।",
    meaning:
      "Keep doing the work that is yours to do, without clinging to its reward.",
    practice: "Review the week with curiosity. Carry forward what helped.",
  },
];
export function reflectionForDate(date: string) {
  return reflections[
    Math.floor(Date.parse(date + "T12:00:00Z") / 86400000) % reflections.length
  ];
}
export function dateInZone(now: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function shiftDay(date: string, days: number) {
  return new Date(Date.parse(date + "T12:00:00Z") + days * 86400000)
    .toISOString()
    .slice(0, 10);
}
