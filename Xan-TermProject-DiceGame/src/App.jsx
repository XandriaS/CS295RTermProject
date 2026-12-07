import { useMemo, useState } from "react";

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
}