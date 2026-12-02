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

export function generateAdaptedQuestion(subject, gradeIndex, stepOffset = 0, struggling = false) {
  const gAdd = struggling ? 0 : gradeIndex;
  const n = (stepOffset * 7 + gradeIndex * 3 + 2) % 9 + 1;

  if (subject === "math") {
    if (stepOffset % 2 === 0) {
      const a = n + gAdd;
      const b = (stepOffset % 4) + 1;
      const ans = a + b;
      return {
        skillName: SUBJECT_SKILLS.math.skills[stepOffset % 4],
        prompt: `Pip gathers ${a} amber pebbles and finds ${b} more. How many pebbles in all?`,
        choices: [String(ans), String(ans + 2), String(Math.max(1, ans - 1))],
        ansIdx: 0,
        hint: `Start at ${a} and count forward ${b}.`
      };
    } else {
      const total = n + 4 + gAdd;
      const sub = 2;
      const ans = total - sub;
      return {
        skillName: SUBJECT_SKILLS.math.skills[1],
        prompt: `${total} fern leaves are in the nest; ${sub} blow gently to the side. How many stay in the nest?`,
        choices: [String(ans), String(ans + 2), String(Math.max(0, ans - 1))],
        ansIdx: 0,
        hint: `Take away ${sub} from ${total}.`
      };
    }
  }

  if (subject === "reading") {
    const phonicsSets = [
      { prompt: "Which word starts with the /d/ sound like **Dino**?", choices: ["Dragon", "Apple", "Sun"], hint: "Listen for the soft 'd' sound at the start." },
      { prompt: "Blend the sounds /s/ - /u/ - /n/. Which word do they make?", choices: ["Sun", "Map", "Log"], hint: "Say /s/-/u/-/n/ smoothly together." },
      { prompt: "Which word means almost the same thing as **happy**?", choices: ["Joyful", "Sleepy", "Rainy"], hint: "Joyful describes feeling cheerful." },
      { prompt: "In 'Pip quietly tiptoed past the nest', what does **quietly** tell us?", choices: ["How Pip moved softly", "What color the sky is", "How many eggs were there"], hint: "Look at how Pip took steps." }
    ];
    const pick = phonicsSets[stepOffset % phonicsSets.length];
    return {
      skillName: SUBJECT_SKILLS.reading.skills[stepOffset % 4],
      prompt: pick.prompt,
      choices: pick.choices,
      ansIdx: 0,
      hint: pick.hint
    };
  }

  if (subject === "science") {
    const sciSets = [
      { prompt: "Which material preserves ancient dinosaur footprints and leaf imprints?", choices: ["Sedimentary rock", "Mirror glass", "Floating steam"], hint: "Mud and sand layers harden over time." },
      { prompt: "What do green ferns in a valley need to grow healthy leaves?", choices: ["Sunlight and water", "Metal coins", "Snow only"], hint: "Plants use light and moisture." },
      { prompt: "When warm sunlight lifts pond water into invisible vapor, it is called:", choices: ["Evaporation", "Freezing", "Rusting"], hint: "Water turns into vapor rising upward." }
    ];
    const pick = sciSets[stepOffset % sciSets.length];
    return {
      skillName: SUBJECT_SKILLS.science.skills[stepOffset % 4],
      prompt: pick.prompt,
      choices: pick.choices,
      ansIdx: 0,
      hint: pick.hint
    };
  }

  const socSets = [
    { prompt: "You face North and turn 90° clockwise. Which direction do you face?", choices: ["East", "West", "South"], hint: "North → East → South → West." },
    { prompt: "Trading berries for smooth stones without money is called:", choices: ["Bartering", "Volcanism", "Gravity"], hint: "Exchanging goods directly." },
    { prompt: "What helps explorers read symbols and trails on a map?", choices: ["A map legend (key)", "A drumbeat", "A cloud"], hint: "A legend explains map icons." }
  ];
  const pick = socSets[stepOffset % socSets.length];
  return {
    skillName: SUBJECT_SKILLS.social.skills[stepOffset % 4],
    prompt: pick.prompt,
    choices: pick.choices,
    ansIdx: 0,
    hint: pick.hint
  };
}