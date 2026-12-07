import { DiceIcon, RolledDie} from "Dice.jsx";
import cardGrey from "../images/Background_Card_Grey.png";
import cardMedium from "../images/Background_Card_Medium.png";
import blueSocket from "../images/blueSocket.png";
import redSocket from "../images/redSocket.png";
import whiteSocket from "../images/whiteSocket.png";

const colorStyles = {
  blue: {
    dot: "bg-sky-400",
    text: "text-sky-300",
    ring: "ring-sky-300/50",
    glow: "shadow-sky-500/20",
    background: blueSocket,
  },
  red: {
    dot: "bg-rose-400",
    text: "text-rose-300",
    ring: "ring-rose-300/50",
    glow: "shadow-rose-500/20",
    background: redSocket,
  },
  white: {
    dot: "bg-slate-100",
    text: "text-slate-200",
    ring: "ring-white/50",
    glow: "shadow-white/10",
    background: whiteSocket,
  },
};

export function SkillCard({ skill, selected, onClick, rollable = false, assignments, onDrop, onRoll, result }) {
  //dictates which background to use for the card
  const background = rollable ? cardMedium : selected ? cardMedium : cardGrey;
  //this determines how many slots of the card have been filled
  const assignedCount = skill.colors.reduce(
    (count, color) => count + (assignments[`${skill.id}:${color}`] ? 1 : 0),
    0,
  );
  //I want to make it so that when the cards are selected during setup, the card background changes to the colored version
  return (
    //article is the outer border of the card, gold when selected and white when not, also a glow. AI styling
    //change it so the outer glows when it has the correct dice assigned
    <article
      className={`group relative isolate overflow-hidden rounded-2xl border transition duration-200 ${
        selected
          ? "border-amber-300/70 shadow-[0_12px_42px_rgba(251,191,36,0.12)]"
          : "border-white/10 hover:-translate-y-0.5 hover:border-white/25"
      } ${rollable ? "min-h-56" : "min-h-48"}`}
    >
      
      <img
      //background image
        src={background}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      <div className="absolute inset-0 -z-10 bg-slate-950/45" />
      
      <button
      //button that controls both rolling the dice, as well as whether or not its selected
        type="button"
      //onclick is checking if the card is currently rollable or not. durring setup, it uses onclick. during the game, onroll 
        onClick={rollable ? onRoll : onClick}
      //aria-pressed communicates that a card is selected during setup
        aria-pressed={!rollable ? selected : undefined}
        className="flex h-full min-h-[inherit] w-full flex-col p-4 text-left"
      >
        <div className="flex w-full items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
              Skill card
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">{skill.name}</h3>
          </div>
          {rollable ? (
            //This controls the badge in the upper right of the card.
            //During setup it shows a circle that changes to a check when selected
            //during the game it shows how many dice have been assigned to the card
            //im not sure if I like this because while it is consistent and communicative, I think its cluttered.
            <span className="rounded-full border border-white/15 bg-slate-950/45 px-2.5 py-1 text-xs text-white/80">
              {assignedCount}/2 dice
            </span>
          ) : (
            <span
              className={`grid h-7 w-7 place-items-center rounded-full border text-xs font-bold ${
                selected
                  ? "border-amber-300 bg-amber-300 text-slate-950"
                  : "border-white/25 bg-slate-950/35 text-white/50"
              }`}
              aria-hidden="true"
            >
              {selected ? "✓" : "+"}
            </span>
          )}
        </div>

        <div className="mt-5 flex flex-1 items-center justify-center gap-3">
          {skill.colors.map((color) => {
            //Here is where the colored sockets are built
            //each color is assigned a key
            const socketKey = `${skill.id}:${color}`;
            //and checks whether there is a die in the socket
            const die = assignments[socketKey];
            const style = colorStyles[color];

            return rollable ? (
              //If rollable is true, it renders the card for the gameplay screen
              <div
                key={socketKey}
                //stop propagation is used so that if you click on an element, that click doesnt accidently trigger parent elements
                //in this case, clicking on the socket and preventing clicking the card at the same time
                onClick={(event) => event.stopPropagation()}
                //onDragOver and onDragEnter handle the response for their side of the drag and drop functionality
                //The default behavior for browsers is to not allow drag and drop, so preventDefault needs to be used
                onDragOver={(event) => event.preventDefault()}
                onDragEnter={(event) => event.preventDefault()}
                //onDrop calls the onDrop function passing the event, the skill id, and color of the dice
                onDrop={(event) => onDrop(event, skill.id, color)}
                className={`relative grid h-20 w-20 place-items-center rounded-xl border border-dashed bg-slate-950/45 transition ${
                  die ? `border-white/15 shadow-lg ${style.glow}` : "border-white/20 hover:border-white/50"
                }`}
                aria-label={`${color} dice slot`}
              >
                {die ? (
                  //these are the styles for the slots, if a die has been dragged here
                  //it also renders the die in a draggable slot so it can be moved again
                  <span
                    draggable="true"
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/plain", die.id);
                      event.dataTransfer.effectAllowed = "move";
                    }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <RolledDie die={die} />
                  </span>
                ) : (
                  //and if one has not
                  <>                    
                    <span className={`h-9 w-9 rounded-full border-2 ${style.ring} ${style.dot} opacity-80`} />
                    <span className={`absolute -bottom-1 rounded-full bg-slate-950 px-2 text-[9px] font-bold uppercase ${style.text}`}>
                      {color}
                    </span>
                  </>
                )}
              </div>
            ) : (
              //if rollable is false, renders it for the setup screen
              <div
                key={socketKey}
                className="grid h-20 w-20 place-items-center rounded-xl border border-white/10 bg-slate-950/35"
                title={`${color} die required`}
              >
                <DiceIcon color={color} className="h-15 w-15" />
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex w-full items-center justify-between border-t border-white/15 pt-3">
          <span className="text-xs text-white/65">
            {rollable ? (assignedCount ? "Roll this skill" : "Add matching dice") : "Requires"}
          </span>
          {rollable ? (
            //this is the lower portion of the skill card
            //in the game screen, it shows roll this skill/add maching dice
            //if in setup, it shows 'requires'
            //then it also updates the little badge on the lower right of the screen
            <span className="rounded-lg bg-slate-950/40 px-3 py-1 text-sm font-bold text-white">
              {result === null ? "Roll" : `Result  ${result}`}
            </span>
          ) : (
            <span className="flex gap-1">
              {skill.colors.map((color) => (
                <span key={color} className={`h-2 w-2 rounded-full ${colorStyles[color].dot}`} />
              ))}
            </span>
          )}
        </div>
      </button>
    </article>
  );
}