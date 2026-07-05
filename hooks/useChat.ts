"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import {
  createEmptyThread,
  createInitialChatState,
  type ChatState,
  type Message,
  type Persona,
} from "@/types/chat";

const STORAGE_KEY = "persona-chat-state";
const STORAGE_VERSION = 2;

type ChatAction =
  | { type: "SET_PERSONA"; persona: Persona }
  | { type: "ADD_MESSAGE"; persona: Persona; message: Message }
  | { type: "SET_LOADING"; persona: Persona; isLoading: boolean }
  | { type: "HYDRATE"; state: ChatState };

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "SET_PERSONA":
      return { ...state, activePersona: action.persona };
    case "ADD_MESSAGE":
      return {
        ...state,
        threads: {
          ...state.threads,
          [action.persona]: {
            ...state.threads[action.persona],
            messages: [
              ...state.threads[action.persona].messages,
              action.message,
            ],
          },
        },
      };
    case "SET_LOADING":
      return {
        ...state,
        threads: {
          ...state.threads,
          [action.persona]: {
            ...state.threads[action.persona],
            isLoading: action.isLoading,
          },
        },
      };
    case "HYDRATE":
      return action.state;
    default:
      return state;
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizePersona(value: unknown): Persona | null {
  if (typeof value !== "string") return null;
  const lower = value.toLowerCase();
  if (lower === "hitesh") return "hitesh";
  if (lower === "piyush") return "piyush";
  return null;
}

function parseMessage(raw: unknown): Message | null {
  if (!raw || typeof raw !== "object") return null;

  const msg = raw as Record<string, unknown>;
  if (typeof msg.id !== "string") return null;
  if (msg.role !== "user" && msg.role !== "assistant") return null;
  if (typeof msg.content !== "string") return null;

  const timestamp =
    msg.timestamp instanceof Date
      ? msg.timestamp
      : new Date(String(msg.timestamp ?? Date.now()));

  if (Number.isNaN(timestamp.getTime())) return null;

  const persona =
    msg.persona === null || msg.persona === undefined
      ? null
      : normalizePersona(msg.persona);

  return {
    id: msg.id,
    role: msg.role,
    content: msg.content,
    persona,
    timestamp,
  };
}

function parseThread(raw: unknown): Message[] {
  if (!raw || typeof raw !== "object") return [];

  const thread = raw as Record<string, unknown>;
  if (!Array.isArray(thread.messages)) return [];

  return thread.messages
    .map(parseMessage)
    .filter((message): message is Message => message !== null);
}

/**
 * Calls the real /api/chat route. Sends the persona plus prior message
 * history (trimmed down to role + content only — the API route doesn't
 * need id/persona/timestamp) so the model has conversation context.
 */
async function sendMessageToApi(
  history: Message[],
  newContent: string,
  persona: Persona
): Promise<string> {
  const apiMessages = [
    ...history.map((m) => ({ role: m.role, content: m.content })),
    { role: "user" as const, content: newContent },
  ];

  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ persona, messages: apiMessages }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(errorBody?.error || "Failed to send message");
  }

  const data = await res.json();
  return data.reply;
}

interface SerializedMessage {
  id: string;
  role: Message["role"];
  content: string;
  persona: Persona | null;
  timestamp: string;
}

interface SerializedChatState {
  version: number;
  activePersona: Persona;
  threads: Record<Persona, { messages: SerializedMessage[] }>;
}

function serializeState(state: ChatState): string {
  const serialized: SerializedChatState = {
    version: STORAGE_VERSION,
    activePersona: state.activePersona,
    threads: {
      hitesh: {
        messages: state.threads.hitesh.messages.map((m) => ({
          ...m,
          timestamp: m.timestamp.toISOString(),
        })),
      },
      piyush: {
        messages: state.threads.piyush.messages.map((m) => ({
          ...m,
          timestamp: m.timestamp.toISOString(),
        })),
      },
    },
  };
  return JSON.stringify(serialized);
}

function deserializeState(raw: string): ChatState | null {
  try {
    const parsed: Record<string, unknown> = JSON.parse(raw);

    // New threaded format
    if (parsed.threads && typeof parsed.threads === "object") {
      const threadsObj = parsed.threads as Record<string, unknown>;

      const hiteshMessages = parseThread(threadsObj.hitesh ?? threadsObj.Hitesh);
      const piyushMessages = parseThread(threadsObj.piyush ?? threadsObj.Piyush);

      const activePersona =
        normalizePersona(parsed.activePersona) ?? "hitesh";

      return {
        activePersona,
        threads: {
          hitesh: { messages: hiteshMessages, isLoading: false },
          piyush: { messages: piyushMessages, isLoading: false },
        },
      };
    }

    // Legacy single-thread format from earlier build
    if (Array.isArray(parsed.messages)) {
      const legacyPersona = normalizePersona(parsed.activePersona) ?? "hitesh";
      const messages = parsed.messages
        .map(parseMessage)
        .filter((message): message is Message => message !== null);

      return {
        activePersona: legacyPersona,
        threads: {
          hitesh:
            legacyPersona === "hitesh"
              ? { messages, isLoading: false }
              : createEmptyThread(),
          piyush:
            legacyPersona === "piyush"
              ? { messages, isLoading: false }
              : createEmptyThread(),
        },
      };
    }

    return null;
  } catch {
    return null;
  }
}

export function useChat() {
  const [state, dispatch] = useReducer(
    chatReducer,
    null,
    createInitialChatState
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const hydrated = deserializeState(saved);
        if (hydrated) {
          dispatch({ type: "HYDRATE", state: hydrated });
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    try {
      localStorage.setItem(STORAGE_KEY, serializeState(state));
    } catch {
      // Ignore quota / private-mode errors
    }
  }, [state, isHydrated]);

  const setActivePersona = useCallback((persona: Persona) => {
    dispatch({ type: "SET_PERSONA", persona });
  }, []);

  const sendMessage = useCallback(
    async (content: unknown) => {
      if (typeof content !== "string") return;

      const trimmed = content.trim();
      const personaAtSend = state.activePersona;
      const thread = state.threads[personaAtSend];

      if (!trimmed || !thread || thread.isLoading) return;

      const historyBeforeSend = thread.messages;

      const userMessage: Message = {
        id: generateId(),
        role: "user",
        content: trimmed,
        persona: null,
        timestamp: new Date(),
      };

      dispatch({
        type: "ADD_MESSAGE",
        persona: personaAtSend,
        message: userMessage,
      });
      dispatch({
        type: "SET_LOADING",
        persona: personaAtSend,
        isLoading: true,
      });

      try {
        const reply = await sendMessageToApi(
          historyBeforeSend,
          trimmed,
          personaAtSend
        );

        const assistantMessage: Message = {
          id: generateId(),
          role: "assistant",
          content: reply,
          persona: personaAtSend,
          timestamp: new Date(),
        };

        dispatch({
          type: "ADD_MESSAGE",
          persona: personaAtSend,
          message: assistantMessage,
        });
      } catch (error) {
        console.error("Failed to send message:", error);

        const errorMessage: Message = {
          id: generateId(),
          role: "assistant",
          content:
            error instanceof Error
              ? `Sorry, something went wrong: ${error.message}`
              : "Sorry, something went wrong. Please try again.",
          persona: personaAtSend,
          timestamp: new Date(),
        };

        dispatch({
          type: "ADD_MESSAGE",
          persona: personaAtSend,
          message: errorMessage,
        });
      } finally {
        dispatch({
          type: "SET_LOADING",
          persona: personaAtSend,
          isLoading: false,
        });
      }
    },
    [state.activePersona, state.threads]
  );

  const activeThread =
    state.threads[state.activePersona] ?? state.threads.hitesh;

  return {
    activePersona: state.activePersona,
    messages: activeThread.messages,
    isLoading: activeThread.isLoading,
    setActivePersona,
    sendMessage,
  };
}