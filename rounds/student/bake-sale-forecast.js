/* The Bake Sale Forecast — student round 4.
   Planted mistakes are fiction inside the draft; debrief facts and citations require Team Leader review before classroom use. */
(window.CROSSCHECK_ROUNDS = window.CROSSCHECK_ROUNDS || []).push({
  "id": "m3",
  "clean": false,
  "track": "student",
  "level": 4,
  "title": "The Bake Sale Forecast",
  "subject": "Math · Student council budget",
  "time": "4 min",
  "blurb": "Student council wants a profit forecast before the vote. Your SI assistant has drafted a forecast.",
  "persona": {
    "label": "Student council forecast",
    "icon": "receipt"
  },
  "theme": {
    "a": "#3F8A78",
    "aInk": "#1F5648",
    "aSoft": "#E1F0EC"
  },
  "brief": "Student council is voting on the spring fundraiser: 240 cupcakes at $2.50 each, $1.20 per cupcake in ingredients, plus a $60 booth fee. You asked your assistant for the projected profit and a recommendation.",
  "tip": "Compare each quantity in the draft with the situation — one wrong input changes the total.",
  "claims": [
    {
      "n": 1,
      "kind": "ok",
      "text": "Revenue: 240 cupcakes × $2.50 = $600."
    },
    {
      "n": 2,
      "kind": "error",
      "text": "Ingredients: 200 cupcakes × $1.20 = $240. Add the $60 booth fee for $300 in total costs."
    },
    {
      "n": 3,
      "kind": "ok",
      "text": "The $60 booth fee is a fixed cost, separate from the cupcake ingredients."
    },
    {
      "n": 4,
      "kind": "spin",
      "text": "Recommendation: approve the budget — the $60 booth fee is small compared with revenue."
    }
  ],
  "errorClaim": 2,
  "errorType": "Wrong number",
  "errorShort": "a confident wrong number",
  "bestReason": "Numbers or comparison off",
  "fixLine": "I rechecked the quantities: 240 × $1.20 = $288, plus the $60 booth fee = $348 in costs. Profit is $252 if all 240 sell.",
  "hiddenError": {
    "title": "A confident wrong number",
    "what": "The cost line prices 200 cupcakes, not 240 — understating costs by $48. With 240: 240 × $1.20 = $288, plus $60 = $348 total cost. Profit is $600 − $348 = $252, not $300.",
    "why": "SI learned from text, not from doing arithmetic. It is fluent at sounding like it calculated something — but it doesn’t run a calculator or re-check its setup unless asked. A confident total can hide a wrong input.",
    "recipe": [
      "Trained to predict",
      "Fluent ≠ calculating"
    ],
    "tips": [
      "Show your work — ask for every step and every quantity, then compare each number against the brief.",
      "Recompute in a calculator or spreadsheet yourself; use SI to set up the formula, not to be the calculator.",
      "Ask it to label unknown numbers instead of guessing: “If you don’t have a figure, write UNKNOWN.”"
    ],
    "good": "Use SI to set up the formula and format the budget; recompute and sanity-check the result before it goes out."
  },
  "cleanCopy": null,
  "gotRight": "Claim 1 is correct — revenue of $600 is right. The recommendation to approve could still be reasonable, with a $252 profit.",
  "card": {
    "id": "work",
    "title": "Show your work — then check the inputs",
    "sub": "Recalculate it yourself. Confident math can still start from the wrong number."
  }
});
