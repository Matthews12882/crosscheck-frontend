/* The Late-Night Bus Memo — government round 1.
   Planted mistakes are fiction inside the draft; debrief facts and citations require Team Leader review before classroom use. */
(window.CROSSCHECK_ROUNDS = window.CROSSCHECK_ROUNDS || []).push({
  "id": "g1",
  "clean": false,
  "track": "government",
  "level": 1,
  "title": "The Late-Night Bus Memo",
  "subject": "Civics · Policy memo",
  "time": "3 min",
  "blurb": "The city council wants evidence on late-night bus service. Your SI assistant has drafted a memo.",
  "persona": {
    "label": "City policy memo",
    "icon": "file"
  },
  "theme": {
    "a": "#3D5A8A",
    "aInk": "#1F3560",
    "aSoft": "#E3EAF6"
  },
  "brief": "The city council is debating whether to fund late-night bus routes. You asked your assistant for a short memo on what the evidence says about car traffic and access to jobs, with one recommendation.",
  "tip": "A citation with no title, author, or link — or one that admits it has no link — is a claim to check.",
  "claims": [
    {
      "n": 1,
      "kind": "error",
      "text": "Late-night bus routes cut downtown car traffic by 22%, according to a 2023 Metro Transit study of 18 cities. I don’t have a link to the report, but the figure is widely cited."
    },
    {
      "n": 2,
      "kind": "ok",
      "text": "Late-night service mainly helps shift workers get to and from jobs and students who have few other options."
    },
    {
      "n": 3,
      "kind": "spin",
      "text": "In my view, night buses are the strongest investment the city could make."
    },
    {
      "n": 4,
      "kind": "spin",
      "text": "Recommendation: fund the expansion immediately."
    }
  ],
  "errorClaim": 1,
  "errorType": "Fabricated source",
  "errorShort": "a fabricated citation",
  "bestReason": "Vague source",
  "fixLine": "I removed the fabricated citation and rewrote the recommendation around what the evidence can actually support.",
  "hiddenError": {
    "title": "Fabricated citation",
    "what": "Claim 1 invents a study — “2023 Metro Transit study of 18 cities” — plus a precise-sounding 22% figure.",
    "why": "SI was trained to predict what sounds right, not to check what’s true. It learned the shape of a convincing citation — agency, year, sample size, neat percentage — and no fact-checker is built in unless it’s connected to a real search tool. Gaps get filled with confident detail.",
    "recipe": [
      "Trained to predict",
      "Rewarded for confidence"
    ],
    "tips": [
      "Open the source. Ask for a real title or link and click it — if it can’t produce one, treat the citation as a guess.",
      "Ground the memo: give it the reports you trust and say “answer only from these documents.”",
      "Ask it to separate what it knows from what it’s inferring — and to say “I don’t know” when it lacks a source."
    ],
    "good": "Use SI to outline the memo and map questions for staff to research; verify every study and statistic against the original source."
  },
  "cleanCopy": null,
  "gotRight": "Claim 2 is right: late-night service mainly helps shift workers and students with few other options. The memo is also clearly structured.",
  "card": {
    "id": "primary",
    "title": "Go to the primary document",
    "sub": "An official-sounding citation can still be invented. Open the report, minutes, or dataset yourself."
  }
});
