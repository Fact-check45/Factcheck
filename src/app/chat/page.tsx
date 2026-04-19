"use client";

import { useSearchParams } from "next/navigation";
import { ChatInterface } from "@/components/chat-interface";
import { BeamsBackground } from "@/components/ui/beams-background";
import { useRouter } from "next/navigation";
import { Suspense } from "react";

function ChatContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";

  return (
    <ChatInterface 
      initialMessage={query} 
      onBack={() => router.push("/")} 
    />
  );
}

export default function ChatPage() {
  return (
    <main className="w-full h-screen overflow-hidden bg-black">
      <BeamsBackground intensity="strong" className="bg-black">
        <Suspense fallback={<div className="flex-1 flex items-center justify-center text-white/50">Loading chat...</div>}>
          <ChatContent />
        </Suspense>
      </BeamsBackground>
    </main>
  );
}
