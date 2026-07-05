"use client";

import { PERSONAS, PERSONA_LABELS, type Persona } from "@/types/chat";

interface PersonaSwitchProps {
  activePersona: Persona;
  onPersonaChange: (persona: Persona) => void;
}

const personaStyles: Record<Persona, { active: string; inactive: string }> = {
  hitesh: {
    active: "bg-indigo-600 text-white shadow-sm",
    inactive: "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800",
  },
  piyush: {
    active: "bg-emerald-600 text-white shadow-sm",
    inactive: "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800",
  },
};

export default function PersonaSwitch({
  activePersona,
  onPersonaChange,
}: PersonaSwitchProps) {
  return (
    <div
      className="inline-flex rounded-lg bg-zinc-900 p-1 ring-1 ring-zinc-700/50"
      role="group"
      aria-label="Select persona"
    >
      {PERSONAS.map((persona) => {
        const isActive = activePersona === persona;
        const styles = personaStyles[persona];

        return (
          <button
            key={persona}
            type="button"
            onClick={() => onPersonaChange(persona)}
            aria-pressed={isActive}
            className={[
              "rounded-md px-4 py-1.5 text-sm font-medium transition-all duration-200",
              isActive ? styles.active : styles.inactive,
            ].join(" ")}
          >
            {PERSONA_LABELS[persona]}
          </button>
        );
      })}
    </div>
  );
}
