import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { useStore } from "../store/StoreContext";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "error";
  text: string;
}

export const PryloAIChatModal: React.FC = () => {
  const {
    isAIChatOpen,
    setAIChatOpen,
    pryloAI,
    products,
    selectedDistrict,
  } = useStore();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isAIChatOpen && messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          text: pryloAI.welcomeMessage,
        },
      ]);
    }
  }, [isAIChatOpen, messages.length, pryloAI.welcomeMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!isAIChatOpen) return null;

  const catalogSummary = products
    .slice(0, 20)
    .map(
      (p) =>
        `${p.name} (${p.brand}) - ₹${p.basePrice}${p.pricingMode === "weight" ? ` per ${p.baseWeightGrams === 1000 ? "1kg" : `${p.baseWeightGrams || 100}g`} (100g–1kg weights)` : ""} | ${p.inStock ? "In Stock" : "Out of Stock"}`
    )
    .join("\n");

  const handleFaqTap = (q: string, a: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: q },
      { id: `a-${Date.now() + 1}`, role: "assistant", text: a },
    ]);
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/prylo-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          district: selectedDistrict.name,
          catalogSummary,
          faqs: pryloAI.faqs.map((f) => ({ q: f.question, a: f.answer })),
          history: messages
            .filter((m) => m.role !== "error")
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "error",
            text: data?.error || "Unable to reach Prylo AI right now.",
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: data.reply,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "error",
          text: "Connection error while contacting Prylo AI. Please try again or tap a quick FAQ above.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setAIChatOpen(false)}
    >
      <div
        className="w-full max-w-lg h-[86vh] sm:h-[620px] bg-[var(--prylo-bg)] rounded-t-3xl sm:rounded-2xl border border-[var(--prylo-border)] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[var(--prylo-border)] rounded-full mx-auto mt-3 sm:hidden" />

        {/* Header */}
        <div className="px-4 py-3.5 bg-[var(--prylo-surface)] border-b border-[var(--prylo-border)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] flex items-center justify-center">
              <Bot className="w-5 h-5" strokeWidth={2.4} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[var(--prylo-text)]">
                Prylo AI Assistant
              </h2>
              <p className="text-[11px] font-semibold text-[var(--prylo-text-muted)]">
                Kerala Shopping Help · {selectedDistrict.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAIChatOpen(false)}
            aria-label="Close Prylo AI"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--prylo-text)] hover:bg-[var(--prylo-card)]"
          >
            <X className="w-5 h-5" strokeWidth={2.5} />
          </button>
        </div>

        {/* Quick FAQ Chips */}
        {pryloAI.faqs.length > 0 && (
          <div className="px-4 py-2.5 border-b border-[var(--prylo-border)] bg-[var(--prylo-bg)] flex items-center gap-2 overflow-x-auto no-scrollbar">
            {pryloAI.faqs.map((faq) => (
              <button
                key={faq.id}
                type="button"
                onClick={() => handleFaqTap(faq.question, faq.answer)}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)] hover:border-[var(--prylo-primary)] whitespace-nowrap"
              >
                {faq.question}
              </button>
            ))}
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-warm-scroll">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm font-medium leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] rounded-br-sm"
                    : msg.role === "error"
                      ? "bg-[#FDF2F2] border border-[#F5C2C0] text-[#8B1E19] rounded-bl-sm"
                      : "bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-[var(--prylo-text)] rounded-bl-sm"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text-muted)]">
                Prylo AI is thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-3 bg-[var(--prylo-card)] border-t border-[var(--prylo-border)] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Nattu Mart masalas, honey, lighters, chocolate, balms..."
            className="flex-1 h-11 px-3.5 rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] text-sm font-semibold text-[var(--prylo-text)] placeholder:text-[var(--prylo-text-muted)]/75 focus:outline-none focus:ring-2 focus:ring-[var(--prylo-primary)]"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Send message"
            className="min-w-[44px] h-11 px-4 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] disabled:opacity-50 text-[var(--prylo-on-primary)] flex items-center justify-center font-extrabold"
          >
            <Send className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </form>
      </div>
    </div>
  );
};
