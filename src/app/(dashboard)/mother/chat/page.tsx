"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import HotlineList from "@/components/crisis/HotlineList";
import { authFetch } from "@/lib/auth/authFetch";
import { useProfile } from "@/lib/auth/useProfile";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { usePageText } from "@/lib/i18n/usePageText";
import { chatText } from "./i18n";
import BloomAvatar from "@/components/chat/BloomAvatar";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  crisisDetected?: boolean;
  timestamp: string;
}

function getOrCreateSessionId(): string {
  const key = "thriving-mama-chat-session-id";
  let sessionId = localStorage.getItem(key);
  if (!sessionId) {
    sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem(key, sessionId);
  }
  return sessionId;
}

function generateNewSessionId(): string {
  const key = "thriving-mama-chat-session-id";
  const sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  localStorage.setItem(key, sessionId);
  return sessionId;
}

export default function ChatPage() {
  const { profile } = useProfile();
  const { t } = useLanguage();
  const pt = usePageText(chatText);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSessionId(getOrCreateSessionId());
  }, []);

  // Only the most recent crisis reply shows the hotline list, so it isn't repeated.
  const latestCrisisId = [...messages]
    .reverse()
    .find((m) => m.role === "assistant" && m.crisisDetected)?.id;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleNewConversation = () => {
    const newId = generateNewSessionId();
    setSessionId(newId);
    setMessages([]);
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const messageText = input.trim();
    setInput("");
    setIsTyping(true);

    try {
      const send = (sid: string) =>
        authFetch("/.netlify/functions/chat", {
          method: "POST",
          body: JSON.stringify({ sessionId: sid, message: messageText }),
        });

      let response = await send(sessionId);

      // 403 = this saved conversation doesn't belong to her (e.g. an old one
      // from before login checks). Start a fresh conversation and try again.
      if (response.status === 403) {
        const freshId = generateNewSessionId();
        setSessionId(freshId);
        response = await send(freshId);
      }

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const data = await response.json();
      const { response: aiContent, crisisDetected } = data;

      const aiMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: aiContent,
        crisisDetected: crisisDetected || false,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: t.crisis.chatError,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <BloomAvatar size={44} className="mt-0.5" />
          <div>
            <h1 className="font-heading text-2xl font-bold text-warm-gray-900 flex items-center gap-2">
              {pt.title}
              <span className="rounded-md bg-warm-gray-200 px-1.5 py-0.5 text-xs font-bold text-warm-gray-700">
                {pt.aiBadge}
              </span>
            </h1>
            <p className="text-sm text-warm-gray-500">{pt.subtitle}</p>
            <p className="mt-1 text-xs text-warm-gray-500">{pt.aiDisclaimer}</p>
          </div>
        </div>
        <button
          onClick={handleNewConversation}
          className="px-4 py-2 text-sm font-medium text-primary-700 border border-primary-300 rounded-lg hover:bg-primary-50 transition-colors"
          aria-label={pt.newConversationAria}
        >
          {pt.newConversation}
        </button>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden p-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && !isTyping && (
            <p className="text-center text-sm text-warm-gray-500 mt-8">{pt.emptyState}</p>
          )}
          {messages.map((message) => (
            <div key={message.id}>
              {/* Her country's hotlines, shown once, on the latest HIGH/CRITICAL reply */}
              {message.id === latestCrisisId && (
                <div className="mb-3 p-4 bg-cream border border-warm-gray-200 rounded-xl">
                  <HotlineList
                    countryCode={profile?.countryCode ?? undefined}
                    introMessage={t.crisis.chatBannerIntro}
                  />
                </div>
              )}
              <div
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "bg-primary-700 text-white rounded-br-sm"
                      : "bg-warm-gray-100 text-warm-gray-800 rounded-bl-sm"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex items-center gap-2 mb-1">
                      <BloomAvatar size={20} />
                      <span className="text-xs font-semibold text-warm-gray-500">{pt.coachName}</span>
                      <span className="rounded bg-warm-gray-200 px-1 text-[10px] font-bold text-warm-gray-700">
                        {pt.aiBadge}
                      </span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-warm-gray-100 rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-warm-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-warm-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-warm-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-warm-gray-200 p-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={pt.placeholder}
              className="flex-1 px-4 py-3 rounded-xl border border-warm-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-warm-gray-800 placeholder:text-warm-gray-400"
              aria-label={pt.inputAria}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="px-5 py-3 bg-primary-700 text-white rounded-xl font-semibold hover:bg-primary-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label={pt.sendAria}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
          <p className="mt-2 text-xs text-warm-gray-400 text-center">
            {t.crisis.chatFooter}{" "}
            <Link href="/mother/crisis-support" className="underline font-semibold text-red-600">
              {t.crisis.chatFooterLink}
            </Link>
            .
          </p>
        </div>
      </Card>
    </div>
  );
}
