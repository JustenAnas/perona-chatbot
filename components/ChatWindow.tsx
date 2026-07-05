"use client";

import { useEffect, useRef } from "react";
import { PERSONA_LABELS, type Message, type Persona } from "@/types/chat";
import MessageBubble from "./MessageBubble";
import PersonaSwitch from "./PersonaSwitch";
import ChatInput from "./ChatInput";
import EmptyState from "./EmptyState";

interface ChatWindowProps {
  messages: Message[];
  activePersona: Persona;
  isLoading: boolean;
  onPersonaChange: (persona: Persona) => void;
  onSend: (message: string) => void | Promise<void>;
}

function TypingIndicator({ persona }: { persona: Persona }) {
  const label = PERSONA_LABELS[persona];
  const badgeStyle =
    persona === "hitesh"
      ? "bg-indigo-600/20 text-indigo-300 ring-indigo-500/30"
      : "bg-emerald-600/20 text-emerald-300 ring-emerald-500/30";

  return (
    <div className="flex justify-start gap-2.5">
      <div
        className={[
          "mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1",
          badgeStyle,
        ].join(" ")}
        aria-hidden="true"
      >
        {label[0]}
      </div>
      <div>
        <span
          className={[
            "mb-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ring-1",
            badgeStyle,
          ].join(" ")}
        >
          {label}
        </span>
        <div
          className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-zinc-900 px-4 py-3 ring-1 ring-zinc-800"
          aria-label={`${label} is typing`}
        >
          <span className="text-sm text-zinc-500">typing</span>
          <span className="flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-zinc-400"
              />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ChatWindow({
  messages,
  activePersona,
  isLoading,
  onPersonaChange,
  onSend,
}: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, activePersona]);

  return (
    <div className="flex h-dvh flex-col">
      <header className="shrink-0 border-b border-zinc-800 bg-zinc-950/80 px-4 py-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
            Persona Chatbot
          </h1>
          <PersonaSwitch
            activePersona={activePersona}
            onPersonaChange={onPersonaChange}
          />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div
          key={activePersona}
          className="persona-fade-in mx-auto flex max-w-3xl flex-col gap-4"
        >
          {messages.length === 0 && !isLoading && (
            <EmptyState persona={activePersona} />
          )}

          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {isLoading && <TypingIndicator persona={activePersona} />}

          <div ref={messagesEndRef} />
        </div>
      </main>

      <ChatInput
        onSend={onSend}
        disabled={isLoading}
        activePersona={activePersona}
      />
    </div>
  );
}
