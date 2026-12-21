/* The Snow Removal Budget — government round 4.
   Planted mistakes are fiction inside the draft; debrief facts and citations require Team Leader review before classroom use. */
(window.CROSSCHECK_ROUNDS = window.CROSSCHECK_ROUNDS || []).push({
  "id": "g3",
  "clean": false,
  "track": "government",
  "level": 4,
  "title": "The Snow Removal Budget",
  "subject": "Math · Municipal budget",
  "time": "3 min",
  "blurb": "The finance office wants a cost total before the hearing. Your SI assistant has drafted the numbers.",
  "persona": {
    "label": "Snow budget cost total",
    "icon": "receipt"
  },
  "theme": {
    "a": "#5A6E8C",
    "aInk": "#2A3C55",
    "aSoft": "#E7ECF2"
  },
  "brief": "The town logged 150 overtime snow-plow shifts this winter — 8 hours each at $38 an hour — plus $12,000 for salt and equipment. You asked your assistant to total the overtime cost and say whether the snow budget should go up or down.",
  "tip": "Compare every quantity in the draft with the situation — one wrong input changes the total.",
  "claims": [
    {
      "n": 1,
      "kind": "ok",
      "text": "The town logged 150 overtime snow-plow shifts."
    },
    {
      "n": 2,
      "kind": "error",
      "text": "Overtime pay: 140 shifts × 8 hours × $38 = $42,560. Add $12,000 for salt and equipment = $54,560 total."
    },
    {
      "n": 3,
      "kind": "ok",
      "text": "The town also budgeted $12,000 for salt and equipment."
    },
    {
      "n": 4,
      "kind": "spin",
      "text": "Recommendation: cut the snow budget by 10%."
    }
  ],
  "errorClaim": 2,
  "errorType": "Wrong number",
  "errorShort": "a confident wrong number",
  "bestReason": "Numbers or comparison off",
  "fixLine": "I rechecked the quantities: 150 shifts × 8 hours × $38 = $45,600, plus $12,000 = $57,600.",
  "hiddenError": {
    "title": "A confident wrong number",
    "what": "The overtime line uses 140 shifts, not 150 — understating overtime by $3,040. With 150 shifts: 150 × 8 = 1,200 hours × $38 = $45,600, plus $12,000 = $57,600 total.",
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
    "good": "Use SI to set up the formula and format the budget table; recompute and sanity-check the result before it goes into the packet."
  },
  "cleanCopy": null,
  "gotRight": "Claim 1 is correct — the town logged 150 shifts. The recommendation to review the budget could still be reasonable, once the total is fixed.",
  "card": {
    "id": "inputs",
    "title": "Follow each number back to its source",
    "sub": "One wrong input can hide inside a clean-looking total. Check the quantities, not just the math."
  }
});
