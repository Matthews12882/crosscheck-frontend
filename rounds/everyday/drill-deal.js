/* The Drill Deal — everyday round 1.
   Planted mistakes are fiction inside the draft; debrief facts and citations require Team Leader review before classroom use. */
(window.CROSSCHECK_ROUNDS = window.CROSSCHECK_ROUNDS || []).push({
  "id": "a1",
  "clean": false,
  "track": "everyday",
  "level": 1,
  "title": "The Drill Deal",
  "subject": "Shopping · Product research",
  "time": "3 min",
  "blurb": "You’re comparing two cordless drills for home repairs. Your SI assistant has drafted a recommendation.",
  "persona": {
    "label": "Drill comparison",
    "icon": "cart"
  },
  "theme": {
    "a": "#8A5A3C",
    "aInk": "#5A3520",
    "aSoft": "#F3E7DD"
  },
  "brief": "You need a cordless drill for basic home repairs. You asked your assistant to compare the Alder 18V and the Birch 20V and pick one for you.",
  "tip": "A ranking from a named “study” that can’t show a link is still a claim to check.",
  "claims": [
    {
      "n": 1,
      "kind": "error",
      "text": "A 2025 ToolCheck study of 30 drills ranked the Alder 18V first for battery life — I couldn’t find a link to the results."
    },
    {
      "n": 2,
      "kind": "ok",
      "text": "The Alder 18V and the Birch 20V both use lithium-ion batteries and come with a two-year warranty."
    },
    {
      "n": 3,
      "kind": "spin",
      "text": "In my view, the Alder is the only drill worth buying."
    },
    {
      "n": 4,
      "kind": "spin",
      "text": "Recommendation: buy the Alder today."
    }
  ],
  "errorClaim": 1,
  "errorType": "Fabricated source",
  "errorShort": "a fabricated citation",
  "bestReason": "Vague source",
  "fixLine": "I removed the made-up study and stuck to specs you can check.",
  "hiddenError": {
    "title": "Fabricated citation",
    "what": "Claim 1 invents a “2025 ToolCheck study of 30 drills” — and then uses that fake ranking to declare the Alder the only choice.",
    "why": "SI was trained to predict what sounds right, not to check what’s true. It learned the shape of a convincing product study — rating site, sample size, neat ranking — and no fact-checker is built in unless it’s connected to a real search tool. So gaps get filled with confident detail.",
    "recipe": [
      "Trained to predict",
      "Rewarded for confidence"
    ],
    "tips": [
      "Open the source. Ask for a real link and click it — if it can’t produce one, treat the claim as a guess.",
      "Use search tools for current prices and specs, then open the retailer’s page or the actual review yourself.",
      "Compare two or three independent reviews, not one confident ranking."
    ],
    "good": "Use SI to list what to compare — voltage, battery, warranty, price — then check current prices and independent reviews yourself."
  },
  "cleanCopy": null,
  "gotRight": "Claim 2 is right: both drills use lithium-ion batteries and come with a two-year warranty. The answer is easy to read.",
  "card": {
    "id": "reviews",
    "title": "Look past the stars",
    "sub": "A ranking is only as good as where it came from. Check a second, independent source."
  }
});
