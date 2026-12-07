import { useState } from "react";
import { DiceIcon } from "./components/Dice.jsx";
import { SkillCard } from "./components/SkillCard.jsx";
import bagImage from "./images/bag.png";

const skills = [
  { id: "cleave", name: "Cleave", colors: ["red", "blue"] },
  { id: "dodge", name: "Dodge", colors: ["blue", "red"] },
  { id: "dive", name: "Dive", colors: ["white", "red"] },
  { id: "leap", name: "Leap", colors: ["white", "blue"] },
];

//this is ai generated styling, just needed something. Used copilot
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

  //this handles toggling the skill cards in setup
  const activeSkills = skills.filter((skill) => selectedSkills.includes(skill.id));

  //This function is called when the form in setup is submitted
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

  //this is the drag and drop functionality
  //I wanted to change it eventually so that white sockets will accept any color die.

  //set assignments is mostly AI
  //My original code was whacky and barely functional there, so I used this to learn the language better with Copilot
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

  //this is how you return a dice to the hand, basically the same thing as above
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

  //This function rolls the dice in a skill card, tabulates them
  //This is a bit bloated currently for what it does, am planning on changing how this is handled
  //currently it may cause issues if a card has multiple of the same color requirements
  //The idea is that the dice would handle how they are rolled and what the return is, so that you can have dice of different sizes
  //or even handle odd returns, that mutate the outcome in some way.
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

  //does what it says on the tin, refills the bag, sets states to empty lists
  //the random fox is something grandfathered in from the last classes assignment requirements
  //We needed to have some form of api call
  //I kept it cuz it makes me laugh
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

  //The styling for the website is AI
  //But, there are a few wonderful assets drawn by my Partner
  //Credit for the bag graphic, the dice, and the skill card backgrounds go to Delaney Starr
  return(
    <main className="mx-auto min-h-screen max-w-7xl px-4 pb-12 pt-6 sm:px-7 sm:pt-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">Xan's Dice Builder - CS295R Term Project</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-white/10 bg-white/4 px-3 py-1.5 text-xs text-slate-300">
            {started ? "In game" : "Setup"}
          </span>
          {started && (
            <button
              type="button"
              onClick={returnToSetup}
              className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/5"
            >
              Edit setup
            </button>
          )}
        </div>
      </header>

      {/*"build your pool" section*/}    
      <section className="mb-7 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/55 px-5 py-6 shadow-2xl shadow-black/10 backdrop-blur sm:px-8 sm:py-8">
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white sm:text-base">
              {started
                ? (
                  <>
                    1. Click on the dice bag to pull a hand <br/>
                    2. Drag dice into matching color sockets <br/>
                    3. Click on the skill card to roll
                    </>
                    )
                : (
                  <>
                    1. Build your dice pool by selecting how many of each die color you want <br/>
                    2. Choose a hand size <br/>
                    3. Select the skill cards you want to use
                    </>
                    )
                  }
            </p>
          </div>
          <div className="hidden items-center gap-2 md:flex" aria-hidden="true">
            {["white", "blue", "red"].map((color) => (
              <div key={color} className="rounded-2xl border border-white/10 bg-black/20 p-2">
                <DiceIcon color={color} className="h-14 w-14" />
              </div>
            ))}
          </div>
        </div>
      </section>

      
      {!started ? (
        //this form handles submitting when you have chosen your options. this includes dice amounts, hand size, and skill card choices.
        <form onSubmit={startGame} className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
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

      //this is where the game portion starts
      ) : (
        <div className="space-y-6">
          <section className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 sm:p-6">
              <SectionHeading
                eyebrow="The bag"
                title="Draw your hand"
                detail={`${bagDice.length} ${bagDice.length === 1 ? "die" : "dice"} remaining`}
              />
              <button
                type="button"
                onClick={drawDice}
                disabled={bagDice.length === 0}
                className="group flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-4 text-left transition hover:border-amber-200/30 hover:bg-black/30 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <img
                  src={bagImage}
                  alt=""
                  className="h-55 w-55 object-contain transition group-hover:scale-105"
                />
                <span>
                  <span className="block font-bold text-white">
                    {bagDice.length > 0 ? `Draw up to ${handSize} dice` : "Bag is empty"}
                  </span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {bagDice.length > 0 ? "Click the bag to draw a random hand." : "Refill to start another round."}
                  </span>
                </span>
              </button>

              <div
                className="mt-5 rounded-2xl border border-dashed border-white/10 bg-black/15 p-4"
                onDragOver={(event) => event.preventDefault()}
                onDrop={returnDieToHand}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-300">Your hand</h3>
                  <span className="text-xs text-slate-500">{handDice.length} dice</span>
                </div>
                {handDice.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {handDice.map((die) => (
                      <span
                        key={die.id}
                        draggable="true"
                        onDragStart={(event) => {
                          event.dataTransfer.setData("text/plain", die.id);
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        aria-label={`${die.color} die; drag to a matching slot`}
                        className={`cursor-grab rounded-xl border border-white/10 bg-slate-950/40 p-1 transition hover:-translate-y-1 hover:ring-2 active:cursor-grabbing`}
                      >
                        <DiceIcon color={die.color} className="h-12 w-12" />
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs leading-5 text-slate-500">
                    {roundDice.length > 0
                      ? "Your available dice are on skill cards. Drag them back here to remove them from a slot."
                      : "Draw from the bag to get started."}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 sm:p-6">
              <SectionHeading
                eyebrow="The roll"
                title="Play a skill"
                detail="Drop each die into a matching color slot, then roll the card."
              />
              {notice && (
                <p role="status" className="mb-4 rounded-xl border border-amber-200/15 bg-amber-200/5 px-4 py-3 text-sm text-amber-100">
                  {notice}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {activeSkills.map((skill) => (
                  <SkillCard
                    key={skill.id}
                    skill={skill}
                    rollable
                    assignments={assignments}
                    result={results[skill.id] ?? null}
                    onDrop={dropDie}
                    onRoll={() => rollSkill(skill)}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="grid gap-5 rounded-3xl border border-white/10 bg-slate-900/50 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/10 bg-black/20 text-2xl">
                {fox ? (
                  <img src={fox} alt="A fox for good luck" className="h-full w-full rounded-2xl object-cover" />
                ) : (
                  <span aria-hidden="true">🦊</span>
                )}
              </div>
              <div>
                <h2 className="font-semibold text-white">Return your dice to the bag and get a new fox for luck.</h2>
                {foxError && (
                  <p role="alert" className="mt-1 text-xs text-rose-300">
                    Dice were refilled, but the fox image could not load: {foxError}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={refillBag}
              disabled={isFetchingFox}
              className="rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:border-amber-200/40 hover:bg-amber-200/5 disabled:cursor-wait disabled:opacity-50"
            >
              {isFetchingFox ? "Refilling..." : "Refill bag"}
            </button>
          </section>
        </div>
      )}

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-5 text-[11px] text-slate-600">
        <span>CS295R Term Project</span>
      </footer>
    </main>
  );
}

export default App;