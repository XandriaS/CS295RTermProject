import { useState } from "react";
import { DiceIcon } from "./components/Dice.jsx";
import { SkillCard } from "./components/SkillCard.jsx";

const skills = [
  { id: "cleave", name: "Cleave", colors: ["red", "blue"] },
  { id: "dodge", name: "Dodge", colors: ["blue", "red"] },
  { id: "dive", name: "Dive", colors: ["white", "red"] },
  { id: "leap", name: "Leap", colors: ["white", "blue"] },
];

//this is ai generated styling, just needed something
function SectionHeading({ eyebrow, title, detail, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.24em] text-amber-300/80">
          {eyebrow}
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{title}</h2>
        {detail && <p className="mt-1 text-sm text-slate-400">{detail}</p>}
      </div>
      {action}
    </div>
  );
}

function App() {
  const [counts, setCounts] = useState({ white: 4, blue: 4, red: 4 });
  const [handSize, setHandSize] = useState(4);
  const [selectedSkills, setSelectedSkills] = useState(["cleave", "dodge", "dive", "leap"]);
  const [started, setStarted] = useState(false);
  const [bagDice, setBagDice] = useState([]);
  const [roundDice, setRoundDice] = useState([]);
  const [handDice, setHandDice] = useState([]);
  const [assignments, setAssignments] = useState({});
  const [results, setResults] = useState({});
  const [fox, setFox] = useState("");
  const [foxError, setFoxError] = useState("");
  const [isFetchingFox, setIsFetchingFox] = useState(false);
  const [notice, setNotice] = useState("");

  const activeSkills = skills.filter((skill) => selectedSkills.includes(skill.id));

  const toggleSkill = (skillId) => {
    setSelectedSkills((current) =>
      current.includes(skillId)
        ? current.filter((id) => id !== skillId)
        : [...current, skillId],
    );
  };

  const startGame = (event) => {
    event.preventDefault();
    const dice = Object.entries(counts).flatMap(([color, count]) =>
      Array.from({ length: count }, (_, index) => ({
        id: `${color}-${index}`,
        color,
        face: 1,
      })),
    );
    setBagDice(dice);
    setRoundDice([]);
    setHandDice([]);
    setAssignments({});
    setResults({});
    setNotice("");
    setStarted(true);
  };

  const drawDice = () => {
    if (bagDice.length === 0) {
      setNotice("The bag is empty. Refill it to draw again.");
      return;
    }

    const available = [...bagDice];
    const drawn = [];
    for (let index = 0; index < handSize && available.length > 0; index += 1) {
      const randomIndex = Math.floor(Math.random() * available.length);
      drawn.push(available.splice(randomIndex, 1)[0]);
    }

    setBagDice(available);
    setRoundDice((current) => [...current, ...drawn]);
    setHandDice((current) => [...current, ...drawn]);
    setNotice("");
  };

  const dropDie = (event, skillId, color) => {
    event.preventDefault();
    const dieId = event.dataTransfer.getData("text/plain");
    const die = roundDice.find((item) => item.id === dieId);
    if (!die || die.color !== color) return;

    const targetKey = `${skillId}:${color}`;
    setAssignments((current) => {
      const next = { ...current };
      for (const [socketKey, assignedDie] of Object.entries(next)) {
        if (assignedDie.id === die.id) delete next[socketKey];
      }
      next[targetKey] = die;
      return next;
    });
    const replacedDie = assignments[targetKey];
    setHandDice((current) => {
      const next = current.filter((item) => item.id !== die.id);
      if (replacedDie && replacedDie.id !== die.id && !next.some((item) => item.id === replacedDie.id)) {
        next.push(replacedDie);
      }
      return next;
    });
    setResults((current) => ({ ...current, [skillId]: null }));
  };

  const returnDieToHand = (event) => {
    event.preventDefault();
    const dieId = event.dataTransfer.getData("text/plain");
    const die = roundDice.find((item) => item.id === dieId);
    if (!die) return;
    setAssignments((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([, assignedDie]) => assignedDie.id !== dieId),
      ),
    );
    setHandDice((current) =>
      current.some((item) => item.id === dieId) ? current : [...current, die],
    );
  };

  const rollSkill = (skill) => {
    const keys = skill.colors.map((color) => `${skill.id}:${color}`);
    const dice = keys.map((key) => assignments[key]).filter(Boolean);
    if (dice.length === 0) {
      setNotice(`Add a ${skill.colors.join(" and ")} die to ${skill.name} before rolling.`);
      return;
    }
    const rolledDice = dice.map((die) => ({
      ...die,
      face: Math.floor(Math.random() * 6) + 1,
    }));
    setAssignments((current) => {
      const next = { ...current };
      keys.forEach((key) => delete next[key]);
      return next;
    });
    setRoundDice((current) =>
      current.map((die) => rolledDice.find((rolled) => rolled.id === die.id) ?? die),
    );
    setResults((current) => ({
      ...current,
      [skill.id]: rolledDice.reduce((sum, die) => sum + die.face, 0),
    }));
    setNotice("");
  };

  const refillBag = async () => {
    setBagDice((current) => [
      ...current,
      ...roundDice.map((die) => ({ ...die, face: 1 })),
    ]);
    setRoundDice([]);
    setHandDice([]);
    setAssignments({});
    setResults({});
    setNotice("All dice returned to the bag.");
    setFoxError("");
    setIsFetchingFox(true);
    try {
      const response = await fetch("https://randomfox.ca/floof");
      if (!response.ok) throw new Error(`Fox service returned ${response.status}`);
      const data = await response.json();
      if (typeof data.image !== "string" || !data.image) {
        throw new Error("Fox service returned an invalid image.");
      }
      setFox(data.image);
    } catch (error) {
      setFoxError(error instanceof Error ? error.message : "Could not load a fox image.");
    } finally {
      setIsFetchingFox(false);
    }
  };

  const returnToSetup = () => {
    setStarted(false);
    setBagDice([]);
    setRoundDice([]);
    setHandDice([]);
    setAssignments({});
    setResults({});
    setFoxError("");
    setNotice("");
  };

  return(
    <form>
      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 sm:p-7">
        <SectionHeading
          eyebrow="Step 01"
          title="Build your dice pool"
          detail="Choose how many dice of each color go in the bag."
        />
        <div className="space-y-3">
          {(["white", "blue", "red"]).map((color) => (
            //the above line goes over the array of colors and creates a label and input for each.
            <label
              key={color}
              className="flex items-center justify-between gap-4 rounded-2xl border border-white/8 bg-white/[0.035] p-3.5 transition hover:border-white/15"
            >
              <span className="flex items-center gap-3">
                <DiceIcon color={color} className="h-12 w-12" />
                <span>
                  <span className="block font-semibold capitalize text-slate-100">{color} dice</span>
                  <span className="text-xs text-slate-500">Six-sided</span>
                </span>
              </span>
              <input
                type="number"
                min="1"
                max="6"
                required
                value={counts[color]}
                aria-label={`${color} dice count`}
                onChange={(event) =>
                  setCounts((current) => ({ ...current, [color]: Number(event.target.value) }))
                }
                className="h-11 w-16 rounded-xl border border-white/10 bg-slate-950/70 text-center text-lg font-bold text-white outline-none transition focus:border-amber-300/60"
              />
            </label>
          ))}
        </div>

        <div className="mt-7 border-t border-white/10 pt-6">
          <label htmlFor="hand-size" className="mb-3 flex items-end justify-between gap-3">
            <span>
              <span className="block font-semibold text-white">Hand size</span>
              <span className="mt-1 block text-xs text-slate-500">Dice drawn each time you search the bag.</span>
            </span>
            <span className="text-2xl font-bold text-amber-200">{handSize}</span>
          </label>
          <input
            id="hand-size"
            type="range"
            min="2"
            max="6"
            value={handSize}
            onChange={(event) => setHandSize(Number(event.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-amber-300"
          />
          <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-600">
            <span>2 dice</span>
            <span>6 dice</span>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 sm:p-7">
        <SectionHeading
          eyebrow="Step 02"
          title="Choose your skills"
          detail="Select the cards you want to take with you."
          action={
            <span className="rounded-full border border-amber-200/20 bg-amber-200/10 px-3 py-1.5 text-xs font-semibold text-amber-100">
              {selectedSkills.length} selected
            </span>
          }
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {skills.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              selected={selectedSkills.includes(skill.id)}
              onClick={() => toggleSkill(skill.id)}
              assignments={{}}
            />
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <p className="text-xs text-slate-500">
            {selectedSkills.length === 0
              ? "Select at least one skill card to start."
              : "You can change your dice and cards between runs."}
          </p>
          <button
            type="submit"
            disabled={selectedSkills.length === 0}
            className="rounded-xl bg-amber-300 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Start your run <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
    </form>

          
  );
}

export default App;