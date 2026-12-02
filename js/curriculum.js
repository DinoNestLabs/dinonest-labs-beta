export const GRADES = ["K", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

export const SUBJECT_SKILLS = {
  math: {
    label: "Math",
    skills: ["Counting & Sums", "Take-Away & Difference", "Equal Groups", "Number Patterns"]
  },
  reading: {
    label: "Reading",
    skills: ["Beginning & Ending Sounds", "Word Families & Blends", "Synonyms & Meaning", "Story Clues"]
  },
  science: {
    label: "Science",
    skills: ["Fossil & Rock Layers", "Plant & Dino Habitats", "Weather & Water", "Motion & Forces"]
  },
  social: {
    label: "Social Studies",
    skills: ["Map Directions", "Trading & Sharing", "Community Helpers", "Timelines & Places"]
  }
};

function shuffleChoicesWithAnswer(rawChoices, correctText) {
  const copy = [...rawChoices];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return {
    choices: copy,
    ansIdx: copy.indexOf(correctText)
  };
}

export function generateAdaptedQuestion(subject, gradeIndex, stepOffset = 0, struggling = false) {
  const gAdd = struggling ? 0 : gradeIndex;
  const n = (stepOffset * 7 + gradeIndex * 3 + 2) % 9 + 1;

  if (subject === "math") {
    if (stepOffset % 2 === 0) {
      const a = n + gAdd;
      const b = (stepOffset % 4) + 1;
      const ansStr = String(a + b);
      const d1 = String(a + b + 2);
      const d2 = String(Math.max(1, a + b - 1));
      const { choices, ansIdx } = shuffleChoicesWithAnswer([ansStr, d1, d2], ansStr);
      return {
        skillName: SUBJECT_SKILLS.math.skills[stepOffset % 4],
        prompt: `Pip gathers ${a} amber pebbles and finds ${b} more. How many pebbles in all?`,
        choices,
        ansIdx,
        hint: `Start at ${a} and count forward ${b}.`
      };
    } else {
      const total = n + 4 + gAdd;
      const sub = 2;
      const ansStr = String(total - sub);
      const d1 = String(total - sub + 2);
      const d2 = String(Math.max(0, total - sub - 1));
      const { choices, ansIdx } = shuffleChoicesWithAnswer([ansStr, d1, d2], ansStr);
      return {
        skillName: SUBJECT_SKILLS.math.skills[1],
        prompt: `${total} fern leaves are in the nest; ${sub} blow gently to the side. How many stay in the nest?`,
        choices,
        ansIdx,
        hint: `Take away ${sub} from ${total}.`
      };
    }
  }

  if (subject === "reading") {
    const phonicsSets = [
      { prompt: "Which word starts with the /d/ sound like **Dino**?", right: "Dragon", d1: "Apple", d2: "Sun", hint: "Listen for the soft 'd' sound at the start." },
      { prompt: "Blend the sounds /s/ - /u/ - /n/. Which word do they make?", right: "Sun", d1: "Map", d2: "Log", hint: "Say /s/-/u/-/n/ smoothly together." },
      { prompt: "Which word means almost the same thing as **happy**?", right: "Joyful", d1: "Sleepy", d2: "Rainy", hint: "Joyful describes feeling cheerful." },
      { prompt: "In 'Pip quietly tiptoed past the nest', what does **quietly** tell us?", right: "How Pip moved softly", d1: "What color the sky is", d2: "How many eggs were there", hint: "Look at how Pip took steps." }
    ];
    const pick = phonicsSets[stepOffset % phonicsSets.length];
    const { choices, ansIdx } = shuffleChoicesWithAnswer([pick.right, pick.d1, pick.d2], pick.right);
    return {
      skillName: SUBJECT_SKILLS.reading.skills[stepOffset % 4],
      prompt: pick.prompt,
      choices,
      ansIdx,
      hint: pick.hint
    };
  }

  if (subject === "science") {
    const sciSets = [
      { prompt: "Which material preserves ancient dinosaur footprints and leaf imprints?", right: "Sedimentary rock", d1: "Mirror glass", d2: "Floating steam", hint: "Mud and sand layers harden over time." },
      { prompt: "What do green ferns in a valley need to grow healthy leaves?", right: "Sunlight and water", d1: "Metal coins", d2: "Snow only", hint: "Plants use light and moisture." },
      { prompt: "When warm sunlight lifts pond water into invisible vapor, it is called:", right: "Evaporation", d1: "Freezing", d2: "Rusting", hint: "Water turns into vapor rising upward." }
    ];
    const pick = sciSets[stepOffset % sciSets.length];
    const { choices, ansIdx } = shuffleChoicesWithAnswer([pick.right, pick.d1, pick.d2], pick.right);
    return {
      skillName: SUBJECT_SKILLS.science.skills[stepOffset % 4],
      prompt: pick.prompt,
      choices,
      ansIdx,
      hint: pick.hint
    };
  }

  const socSets = [
    { prompt: "You face North and turn 90° clockwise. Which direction do you face?", right: "East", d1: "West", d2: "South", hint: "North → East → South → West." },
    { prompt: "Trading berries for smooth stones without money is called:", right: "Bartering", d1: "Volcanism", d2: "Gravity", hint: "Exchanging goods directly." },
    { prompt: "What helps explorers read symbols and trails on a map?", right: "A map legend (key)", d1: "A drumbeat", d2: "A cloud", hint: "A legend explains map icons." }
  ];
  const pick = socSets[stepOffset % socSets.length];
  const { choices, ansIdx } = shuffleChoicesWithAnswer([pick.right, pick.d1, pick.d2], pick.right);
  return {
    skillName: SUBJECT_SKILLS.social.skills[stepOffset % 4],
    prompt: pick.prompt,
    choices,
    ansIdx,
    hint: pick.hint
  };
}
