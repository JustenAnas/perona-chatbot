"use client";

import ReactMarkdown from "react-markdown";
import { PERSONA_LABELS, type Message, type Persona } from "@/types/chat";

interface MessageBubbleProps {
  message: Message;
}

const personaBadgeStyles: Record<Persona, string> = {
  hitesh: "bg-indigo-600/20 text-indigo-300 ring-indigo-500/30",
  piyush: "bg-emerald-600/20 text-emerald-300 ring-emerald-500/30",
};

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-zinc-800 px-4 py-2.5 text-zinc-100 sm:max-w-[75%]">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {message.content}
          </p>
        </div>
      </div>
    );
  }

  const persona = message.persona ?? "hitesh";
  const label = PERSONA_LABELS[persona];
  const badgeStyle = personaBadgeStyles[persona];

  return (
    <div className="flex justify-start gap-2.5">
      <div
        className={[
          "mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1",
          badgeStyle,
        ].join(" ")}
        title={label}
        aria-label={`${label} avatar`}
      >
        {label[0]}
      </div>
      <div className="max-w-[85%] sm:max-w-[75%]">
        <span
          className={[
            "mb-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ring-1",
            badgeStyle,
          ].join(" ")}
        >
          {label}
        </span>
        <div className="prose prose-invert prose-sm max-w-none rounded-2xl rounded-bl-md bg-zinc-900 px-4 py-2.5 ring-1 ring-zinc-800">
          <ReactMarkdown
            components={{
              p: ({ children }) => (
                <p className="mb-2 last:mb-0 leading-relaxed text-zinc-200">
                  {children}
                </p>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-zinc-100">
                  {children}
                </strong>
              ),
              ul: ({ children }) => (
                <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="text-zinc-300">{children}</li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-2 border-l-2 border-zinc-600 pl-3 italic text-zinc-400">
                  {children}
                </blockquote>
              ),
              code: ({ children }) => (
                <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-200">
                  {children}
                </code>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
