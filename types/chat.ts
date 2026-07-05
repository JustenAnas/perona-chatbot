export type Persona = "hitesh" | "piyush";

export type MessageRole = "user" | "assistant";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  persona: Persona | null;
  timestamp: Date;
}

export interface Thread {
  messages: Message[];
  isLoading: boolean;
}

export interface ChatState {
  activePersona: Persona;
  threads: Record<Persona, Thread>;
}

export const PERSONAS: Persona[] = ["hitesh", "piyush"];

export const PERSONA_LABELS: Record<Persona, string> = {
  hitesh: "Hitesh",
  piyush: "Piyush",
};

export function createEmptyThread(): Thread {
  return { messages: [], isLoading: false };
}

export function createInitialChatState(): ChatState {
  return {
    activePersona: "hitesh",
    threads: {
      hitesh: createEmptyThread(),
      piyush: createEmptyThread(),
    },
  };
}
