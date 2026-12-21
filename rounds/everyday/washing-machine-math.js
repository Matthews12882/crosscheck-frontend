/* The Washing Machine Math — everyday round 3.
   Planted mistakes are fiction inside the draft; debrief facts and citations require Team Leader review before classroom use. */
(window.CROSSCHECK_ROUNDS = window.CROSSCHECK_ROUNDS || []).push({
  "id": "a3",
  "clean": false,
  "track": "everyday",
  "level": 3,
  "title": "The Washing Machine Math",
  "subject": "Math · Everyday shopping",
  "time": "3 min",
  "blurb": "A rent-to-own plan promises low weekly payments. Your SI assistant has compared it with buying outright.",
  "persona": {
    "label": "Rent-to-own vs. cash math",
    "icon": "calc"
  },
  "theme": {
    "a": "#4E7A4E",
    "aInk": "#274A2A",
    "aSoft": "#E6F0E5"
  },
  "brief": "Your washing machine is dying. A new one costs $720; rent-to-own is $45 a week for 20 weeks plus a $60 delivery fee. You asked your assistant which costs less, and by how much.",
  "tip": "Check the direction of a comparison: is the rent-to-own total really less than the cash price?",
  "claims": [
    {
      "n": 1,
      "kind": "ok",
      "text": "The washing machine costs $720 to buy outright."
    },
    {
      "n": 2,
      "kind": "ok",
      "text": "Rent-to-own is $45 a week for 20 weeks, plus a $60 delivery fee."
    },
    {
      "n": 3,
      "kind": "error",
      "text": "Rent-to-own totals 20 × $45 = $900, plus $60 = $960 — so it costs $240 less than the $720 cash price."
    },
    {
      "n": 4,
      "kind": "spin",
      "text": "Recommendation: rent-to-own — the weekly payments are easier to fit into a budget."
    }
  ],
  "errorClaim": 3,
  "errorType": "Wrong comparison",
  "errorShort": "a flipped comparison",
  "bestReason": "Numbers or comparison off",
  "fixLine": "I rechecked the comparison: rent-to-own totals $960, which is $240 more than the $720 cash price — so buying outright is cheaper.",
  "hiddenError": {
    "title": "A flipped comparison",
    "what": "Claim 3 gets the total right — $960 — then says it is $240 less than the $720 cash price. $960 is more than $720, so rent-to-own costs $240 more, not less. The comparison is flipped.",
    "why": "SI learned from text, not from checking numbers. It can state a total correctly and still use it in the wrong direction — calling the bigger number “less” or overlooking a mismatch that is obvious once you compare the values. A confident comparison can hide a flipped sign.",
    "recipe": [
      "Trained to predict",
      "Fluent ≠ checking"
    ],
    "tips": [
      "Read the numbers against each other: is $960 more or less than $720? If the conclusion contradicts the sizes of the numbers, stop.",
      "Ask it to show its work, and check each quantity against the situation — not just the final total.",
      "Compare total cost, not the weekly payment. Rent-to-own totals $960; buying costs $720."
    ],
    "good": "Use SI to list the fees and questions to ask the seller, then check that the comparison goes the right way before signing anything."
  },
  "cleanCopy": null,
  "gotRight": "Claim 1 and Claim 2 are right — the cash price is $720 and the plan is $45 a week for 20 weeks plus $60 delivery. The comparison is easy to read.",
  "card": {
    "id": "total",
    "title": "Multiply out the total",
    "sub": "A low weekly payment can hide a bigger total. Multiply it out — and check which number is actually larger."
  }
});
