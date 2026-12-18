// One place for the run's core facts and the donation link, so the hero,
// the donation section, the /donate page, the FAQ and the footer can never
// drift apart. Change a fact here and every page that shows it follows.
export const RUN = {
  name: "Nepal in 10",
  runner: "Rahul Sharma",
  distance: "1,027 km",
  days: 10,
  dailyAverage: "about 103 km",
  dates: "16 to 26 January 2027",
  startDate: "2027-01-16",
  endDate: "2027-01-26",
  highway: "Mahendra Highway",
  startTown: "Mahendranagar",
  finishTown: "Kakarbhitta",
  charity: "Nepal Heart Foundation",
  charityUrl: "https://nepalheart.org.np/",
  // What the money funds (confirmed by the client, 18 Dec 2026).
  cause: "screening for rheumatic heart disease (RHD)",
  screeningGoal: "1,000",
  contactEmail: "ebbnfloadmin@gmail.com",
} as const;

// Nepal Heart Foundation's own WhyDonate fundraiser for the run. Only the
// give button on /donate links here directly; every other Donate button on
// the site goes to /donate first, so donors see the total before they give.
export const DONATE_URL =
  "https://whydonate.com/fundraising/nepal-in-10-run-for-hearts?v=1mqv650";

export const DONATE_PAGE = "/donate";

export const SITE_URL = "https://www.nepalin10.com";
