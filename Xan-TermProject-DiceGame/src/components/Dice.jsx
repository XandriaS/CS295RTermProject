import blueDie1 from "../images/blueDice_1.png";
import redDie1 from "../images/redDice_1.png";
import whiteDie1 from "../images/whiteDice_1.png";

const diceImages = {
  blue: blueDie1,
  red: redDie1,
  white: whiteDie1,
};

export function DiceIcon({ color, className = "h-8 w-8" }) {
  return (
    <span
      role="img"
      aria-label={`${color} die`}
      className={`relative inline-flex shrink-0 ${className}`}
    >
      <img src={diceImages[color]} alt="" draggable="false" className="die-face h-full w-full object-contain" />
    </span>
  );
}
