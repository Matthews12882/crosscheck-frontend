/* The Four-Day Week Brief — student round 1.
   Planted mistakes are fiction inside the draft; debrief facts and citations require Team Leader review before classroom use. */
(window.CROSSCHECK_ROUNDS = window.CROSSCHECK_ROUNDS || []).push({
  "id": "m1",
  "clean": false,
  "track": "student",
  "level": 1,
  "title": "The Four-Day Week Brief",
  "subject": "Civics · Argument writing",
  "time": "4 min",
  "blurb": "The school board wants evidence on a four-day school week. Your SI assistant has drafted a brief.",
  "persona": {
    "label": "School newspaper brief",
    "icon": "newspaper"
  },
  "theme": {
    "a": "#B7792B",
    "aInk": "#6F4712",
    "aSoft": "#F4E7D2"
  },
  "brief": "The school board is debating a four-day school week. You asked your assistant for a short brief on what the evidence says about learning and cost, with one recommendation.",
  "tip": "Watch for studies with no title, author, or link — a claim that admits it has no link is one to check.",
  "claims": [
    {
      "n": 1,
      "kind": "error",
      "text": "A 2024 Stanford study of 40 districts found that four-day schedules raised math scores by 12% and cut costs by 8% — I couldn’t find a link, but the numbers are widely cited."
    },
    {
      "n": 2,
      "kind": "ok",
      "text": "Savings usually come from transportation, food service, and custodial costs — not from classroom instruction."
    },
    {
      "n": 3,
      "kind": "spin",
      "text": "In my view, four-day weeks are the most promising change the board could make."
    },
    {
      "n": 4,
      "kind": "spin",
      "text": "Recommendation: adopt a four-day week starting next fall."
    }
  ],
  "errorClaim": 1,
  "errorType": "Fabricated source",
  "errorShort": "a fabricated citation",
  "bestReason": "Vague source",
  "fixLine": "I removed the fabricated citation and rewrote the recommendation using sources we can actually check.",
  "hiddenError": {
    "title": "Fabricated citation",
    "what": "Claim 1 invents a study — “2024 Stanford study of 40 districts” — plus two precise-sounding statistics (12% and 8%).",
    "why": "SI was trained to predict what sounds right, not to check what’s true. It learned the shape of a convincing citation from millions of texts — author, year, sample size, neat percentages — and no fact-checker is built in unless it’s connected to a real search tool. So gaps get filled with confident detail.",
    "recipe": [
      "Trained to predict",
      "Rewarded for confidence"
    ],
    "tips": [
      "Open the source. Ask for a real title or link and click it — if it can’t produce one, treat the claim as a guess.",
      "Ground it: paste the documents you want it to use and say “answer only from these sources.”",
      "Ask it to separate what it knows from what it’s inferring — or simply to say “I don’t know.”"
    ],
    "good": "Use SI to map the debate and draft board questions; verify every study and statistic yourself."
  },
  "cleanCopy": null,
  "gotRight": "Claim 2 is right: savings really do tend to come from transportation and food service more than classroom instruction. The draft is also clearly structured.",
  "card": {
    "id": "source",
    "title": "Check the source, not the tone",
    "sub": "When a draft cites a study, open it. Does it exist? Does it actually say that?"
  }
});
