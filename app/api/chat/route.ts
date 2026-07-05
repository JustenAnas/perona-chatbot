import { NextRequest, NextResponse } from "next/server";
import { genAI, GEMINI_MODEL } from "@/lib/gemini";
import { getSystemPrompt, isValidPersona } from "@/lib/personas";

type IncomingMessage = {
  role: "user" | "assistant";
  content: string;
};

type RequestBody = {
  persona: string;
  messages: IncomingMessage[];
};

 
function parseCoTResponse(rawText: string) {
  const fallback = {
    understand: "",
    personaCheck: "",
    think: "",
    output: rawText.trim(),
  };

  const start = rawText.indexOf("{");
  if (start === -1) return fallback;

  let depth = 0;
  let inString = false;
  let escaped = false;
  let end = -1;

  for (let i = start; i < rawText.length; i++) {
    const ch = rawText[i];

    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === "{") depth++;
      if (ch === "}") {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
  }

  if (end === -1) return fallback;

  try {
    const parsed = JSON.parse(rawText.slice(start, end + 1));
    return {
      understand: typeof parsed.understand === "string" ? parsed.understand : "",
      personaCheck:
        typeof parsed.personaCheck === "string" ? parsed.personaCheck : "",
      think: typeof parsed.think === "string" ? parsed.think : "",
      output: typeof parsed.output === "string" ? parsed.output : fallback.output,
    };
  } catch {
    return fallback;
  }
}

export async function POST(req: NextRequest) {
  let body: RequestBody;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body." },
      { status: 400 }
    );
  }

  const { persona, messages } = body;

  if (!isValidPersona(persona)) {
    return NextResponse.json(
      { error: "persona must be 'hitesh' or 'piyush'." },
      { status: 400 }
    );
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "messages must be a non-empty array." },
      { status: 400 }
    );
  }

  try {
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction: getSystemPrompt(persona),
    });

 
    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1];

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastMessage.content);
    const rawText = result.response.text();

    const parsed = parseCoTResponse(rawText);

    return NextResponse.json({
      reply: parsed.output,
     
      reasoning: {
        understand: parsed.understand,
        personaCheck: parsed.personaCheck,
        think: parsed.think,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";

    if (message.toLowerCase().includes("rate") || message.includes("429")) {
      return NextResponse.json(
        { error: "Gemini rate limit hit — wait a few seconds and try again." },
        { status: 429 }
      );
    }

    console.error("Gemini API error:", message);
    return NextResponse.json(
      { error: "Something went wrong talking to the model. Try again." },
      { status: 500 }
    );
  }
}