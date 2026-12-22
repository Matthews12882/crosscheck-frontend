/* Shared app configuration: tracks, levels, flag reasons, and Playbook cards. */
(function(){
  window.CROSSCHECK_TRACKS = [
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
  window.CROSSCHECK_LEVELS = [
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
  window.CROSSCHECK_REASONS = ["Agrees too easily","Overstated","Vague source","Numbers or comparison off","Opinion as fact","Other"];
  window.CROSSCHECK_REASON_ICONS = ["heart","megaphone","nosearch","calc","quote","dots"];
  window.CROSSCHECK_CARDS = [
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
  window.CROSSCHECK_PURPOSE = [
  {
    "id": "rand",
    "num": "62%",
    "body": "of students use AI tools for homework — up from 48% in May 2025. 67% say more AI use in school will harm critical thinking.",
    "source": "RAND · American Youth Panel · Mar 2026",
    "citation": "RAND, “Student Use of AI for Homework Rises as Concerns Grow About Critical Thinking Skills,” Mar 17, 2026 (American Youth Panel, Dec 2025, over 1,000 students ages 12–29).",
    "url": "https://www.rand.org/news/press/2026/03/student-use-of-ai-for-homework-rises-as-concerns-grow.html",
    "domain": "rand.org",
    "why": "Shows how widespread student SI use already is. Supervision is now an everyday skill, not a niche one."
  },
  {
    "id": "puppart",
    "num": "52.1%",
    "body": "of the time, students followed an AI tool’s wrong answer — a briefing on how it works didn’t help, and made them more likely to reject good answers.",
    "source": "Puppart & Aru · arXiv:2503.10556 · 2026",
    "citation": "Puppart & Aru, “A Brief AI Literacy Intervention Does Not Significantly Reduce Over-Reliance and Increases Under-Reliance on ChatGPT,” arXiv:2503.10556v2, Sep 18, 2026.",
    "url": "https://arxiv.org/abs/2503.10556",
    "domain": "arxiv.org",
    "why": "Explaining SI isn’t enough. That’s why CrossCheck is practice, not a lecture: you review drafts, catch errors, and get feedback."
  },
  {
    "id": "fang",
    "num": "24% → 31%",
    "body": "Planted errors at high dose raised reviewers’ detection of real errors — with no significant rise in false alarms.",
    "source": "Fang et al. · “The Right Amount of Wrong” · 2026 · HBS AI Institute",
    "citation": "Fang, Powell, Painter, Bate & Li, “The Right Amount of Wrong: Error Injection for AI Oversight,” 2026 (SSRN 7108438), summarized by HBS AI Institute, Oct 15, 2026. Study was with PharmD students in a simulated pharmacovigilance task — workplace training, not high-school students.",
    "url": "https://aiinstitute.hbs.edu/staying-in-the-drivers-seat-designing-better-human-oversight-for-ai/",
    "domain": "hbs.edu",
    "why": "Error injection improved detection of real errors without more false alarms. That’s the mechanism CrossCheck turns into a game — including clean drafts so you practice calibrated trust, not just suspicion."
  }
];
})();
