"use client";

import { useCallback, useRef, useEffect, KeyboardEvent } from "react";
import { PERSONA_LABELS, type Persona } from "@/types/chat";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  activePersona: Persona;
}

export default function ChatInput({
  onSend,
  disabled = false,
  activePersona,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const label = PERSONA_LABELS[activePersona];

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [adjustHeight]);

  const handleSend = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea || disabled) return;

    const value = textarea.value.trim();
    if (!value) return;

    void Promise.resolve(onSend(value)).catch((error) => {
      console.error("Failed to send message:", error);
    });

    textarea.value = "";
    textarea.style.height = "auto";
  }, [onSend, disabled]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-zinc-800 bg-zinc-950/80 px-4 py-3 backdrop-blur-sm">
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <textarea
          ref={textareaRef}
          rows={1}
          disabled={disabled}
          placeholder={`Message ${label}…`}
          onInput={adjustHeight}
          onKeyDown={handleKeyDown}
          className={[
            "flex-1 resize-none rounded-xl bg-zinc-900 px-4 py-3 text-sm text-zinc-100",
            "placeholder:text-zinc-500 ring-1 ring-zinc-700/50",
            "focus:outline-none focus:ring-2 focus:ring-zinc-600",
            "disabled:cursor-not-allowed disabled:opacity-50",
          ].join(" ")}
        />
        <button
          type="button"
          onClick={() => handleSend()}
          disabled={disabled}
          aria-label="Send message"
          className={[
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            "bg-zinc-100 text-zinc-900 transition-colors",
            "hover:bg-white disabled:cursor-not-allowed disabled:opacity-40",
          ].join(" ")}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-5 w-5"
          >
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.651 60.651 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.717 60.717 0 0 0 3.478 2.404Z" />
          </svg>
        </button>
      </div>
      <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-zinc-600">
        Enter to send · Shift+Enter for newline
      </p>
    </div>
  );
}
