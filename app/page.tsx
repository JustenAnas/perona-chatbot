"use client";

import ChatWindow from "@/components/ChatWindow";
import { useChat } from "@/hooks/useChat";
import { MatrixRain } from "@/components/ui/matrix-rain";

export default function Home() {
  const {
    messages,
    activePersona,
    isLoading,
    setActivePersona,
    sendMessage,
  } = useChat();

  return (
    <>
      <div className="fixed inset-0 -z-10 opacity-15 pointer-events-none">
        <MatrixRain variant="default" speed={50} fontSize={16} />
      </div>

      <ChatWindow
        messages={messages}
        activePersona={activePersona}
        isLoading={isLoading}
        onPersonaChange={setActivePersona}
        onSend={sendMessage}
      />
    </>
  );
}