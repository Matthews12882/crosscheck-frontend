/* Shared app configuration: tracks, levels, flag reasons, and Playbook cards. */
(function(){
  window.SUPERVISOR_TRACKS = [
  {
    "id": "government",
    "who": "Government worker",
    "short": "Research & policy",
    "name": "Research & policy",
    "audience": "For a city or agency analyst",
    "desc": "Policy memos, public comments, and budget math — where a confident wrong fact can end up in an official packet.",
    "icon": "building",
    "theme": {
      "a": "#3D5A8A",
      "aInk": "#1F3560",
      "aSoft": "#E3EAF6"
    }
  },
  {
    "id": "student",
    "who": "Student",
    "short": "School & campus",
    "name": "School & campus",
    "audience": "For high-school students",
    "desc": "A school paper, a debate, a bake-sale budget, and a science-fair summary — the original four drafts.",
    "icon": "cap",
    "theme": {
      "a": "#4F63E0",
      "aInk": "#27378A",
      "aSoft": "#E5E9FB"
    }
  },
  {
    "id": "everyday",
    "who": "Everyday life",
    "short": "Everyday decisions",
    "name": "Everyday decisions",
    "audience": "For everyday life",
    "desc": "A drill purchase, a health question, a rent-to-own plan, and a moving checklist — ordinary calls where trust matters.",
    "icon": "users",
    "theme": {
      "a": "#8A5A3C",
      "aInk": "#5A3520",
      "aSoft": "#F3E7DD"
    }
  }
];
  window.SUPERVISOR_LEVELS = [
  {
    "id": "beginner",
    "name": "Beginner",
    "icon": "bulb",
    "theme": {
      "a": "#2F8F6F",
      "aInk": "#1F5648",
      "aSoft": "#E4F2EC"
    },
    "tagline": "New to SI",
    "desc": "Tips on, plus a gentle nudge if you miss the mistake.",
    "help": "Tip + gentle nudge"
  },
  {
    "id": "intermediate",
    "name": "Intermediate",
    "icon": "compass",
    "theme": {
      "a": "#4F63E0",
      "aInk": "#27378A",
      "aSoft": "#E8EBFB"
    },
    "tagline": "Used SI a little",
    "desc": "Tips on, one short nudge if you miss — then you’re on your own.",
    "help": "Tip + one nudge"
  },
  {
    "id": "expert",
    "name": "Expert",
    "icon": "bolt",
    "theme": {
      "a": "#B7792B",
      "aInk": "#6F4712",
      "aSoft": "#F6EAD5"
    },
    "tagline": "Know SI well",
    "desc": "No tips, no hints. Just the draft and your judgment.",
    "help": "No tips, no hints"
  }
];
  window.SUPERVISOR_REASONS = ["Agrees too easily","Overstated","Vague source","Numbers or comparison off","Opinion as fact","Other"];
  window.SUPERVISOR_REASON_ICONS = ["heart","megaphone","nosearch","calc","quote","dots"];
  window.SUPERVISOR_CARDS = [
  {
    "id": "primary",
    "icon": "file",
    "title": "Go to the primary document",
    "sub": "An official-sounding citation can still be invented. Open the report, minutes, or dataset yourself."
  },
  {
    "id": "who",
    "icon": "users",
    "title": "Ask whose voice is missing",
    "sub": "A summary that sounds unanimous usually isn’t. Count who was heard — and who wasn’t."
  },
  {
    "id": "inputs",
    "icon": "receipt",
    "title": "Follow each number back to its source",
    "sub": "One wrong input can hide inside a clean-looking total. Check the quantities, not just the math."
  },
  {
    "id": "limits",
    "icon": "seal",
    "title": "Name the limits",
    "sub": "A careful brief says what the evidence can’t tell you. Ship it when it does."
  },
  {
    "id": "source",
    "icon": "search",
    "title": "Check the source, not the tone",
    "sub": "When a draft cites a study, open it. Does it exist? Does it actually say that?"
  },
  {
    "id": "opposite",
    "icon": "swap",
    "title": "Notice when a draft just mirrors you",
    "sub": "A draft that only supports one conclusion may be flattering someone — not informing them."
  },
  {
    "id": "work",
    "icon": "calc",
    "title": "Show your work — then check the inputs",
    "sub": "Recalculate it yourself. Confident math can still start from the wrong number."
  },
  {
    "id": "trust",
    "icon": "seal",
    "title": "Trust what checks out",
    "sub": "When the evidence comes back clean, ship it. Hunting for problems isn’t supervision."
  },
  {
    "id": "reviews",
    "icon": "star",
    "title": "Look past the stars",
    "sub": "A ranking is only as good as where it came from. Check a second, independent source."
  },
  {
    "id": "clinician",
    "icon": "shield",
    "title": "Ask a professional, not just an SI assistant",
    "sub": "For health decisions, SI can help you list questions — not replace a doctor or pharmacist."
  },
  {
    "id": "total",
    "icon": "calc",
    "title": "Multiply out the total",
    "sub": "A low weekly payment can hide a much bigger total. Do the real math before you buy."
  },
  {
    "id": "finalcheck",
    "icon": "listcheck",
    "title": "Verify for real life",
    "sub": "A clear plan is a starting point. Confirm dates, fees, and rules with the people involved."
  }
];
})();
