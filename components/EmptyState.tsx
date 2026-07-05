"use client";

import { PERSONA_LABELS, type Persona } from "@/types/chat";

interface EmptyStateProps {
  persona: Persona;
}

const personaAccent: Record<Persona, string> = {
  hitesh: "text-indigo-400",
  piyush: "text-emerald-400",
};

const personaRing: Record<Persona, string> = {
  hitesh: "ring-indigo-500/30 bg-indigo-600/10",
  piyush: "ring-emerald-500/30 bg-emerald-600/10",
};

export default function EmptyState({ persona }: EmptyStateProps) {
  const label = PERSONA_LABELS[persona];

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div
        className={[
          "mb-4 flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold ring-1",
          personaRing[persona],
          personaAccent[persona],
        ].join(" ")}
      >
        {label[0]}
      </div>
      <p className="text-xl font-medium text-zinc-300">
        Say hi to {label}!
      </p>
      <p className="mt-2 max-w-sm text-sm text-zinc-500">
        This is your private conversation with {label}. Messages here stay
        separate from your chat with{" "}
        {persona === "hitesh" ? "Piyush" : "Hitesh"}.
      </p>
    </div>
  );
}
