import { useEffect, useRef, useState } from "react";
import type {
  ChatMessage,
  ChatStyle,
  ChatThread,
  CityOption,
  Place,
  TempUnit,
  WeatherData,
} from "../types";
import { formatDistanceAr, formatNowTimeAr, formatTempShort } from "../utils/formatters";
import { PlaceImage } from "./PlaceImage";

interface AiChatSheetProps {
  isOpen: boolean;
  onClose: () => void;
  city: CityOption;
  weather: WeatherData;
  tempUnit: TempUnit;
  places: Place[];
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onCreateNewThread: (initialPrompt?: string) => void;
  onAppendMessages: (threadId: string, newMessages: ChatMessage[], newTitle?: string) => void;
  onClearAllThreads: () => void;
  onOpenPlaceDetails: (place: Place) => void;
  chatStyle: ChatStyle;
  focusedPlace: Place | null;
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
}

const QUICK_CHIPS = [
  { id: "cafes", label: "مقاهي بجلسة خارجية" },
  { id: "umbrella", label: "هل أحتاج مظلة؟" },
  { id: "weekend", label: "توقعات عطلة نهاية الأسبوع" },
];

export function AiChatSheet({
  isOpen,
  onClose,
  city,
  weather,
  tempUnit,
  places,
  threads,
  activeThreadId,
  onSelectThread,
  onCreateNewThread,
  onAppendMessages,
  onClearAllThreads,
  onOpenPlaceDetails,
  chatStyle,
  focusedPlace,
  pendingPrompt,
  onClearPendingPrompt,
}: AiChatSheetProps) {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null;

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      setInput(pendingPrompt);
      onClearPendingPrompt();
    }
  }, [isOpen, pendingPrompt, onClearPendingPrompt]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, activeThread?.messages.length, isSending]);

  if (!isOpen) return null;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    setErrorMsg(null);
    setInput("");

    let targetThreadId = activeThread?.id;
    if (!targetThreadId) {
      onCreateNewThread();
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestampLabel: formatNowTimeAr(),
    };

    const currentMessages = activeThread?.messages ?? [];
    const shouldUpdateTitle =
      currentMessages.length <= 1 || activeThread?.title === "محادثة جديدة";

    onAppendMessages(
      targetThreadId,
      [userMsg],
      shouldUpdateTitle ? trimmed.slice(0, 36) : undefined
    );

    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: [...currentMessages, userMsg].map((m) => ({
            role: m.role,
            text: m.text,
          })),
          cityName: city.fullName,
          weather,
          places,
          chatStyle,
          focusedPlace,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || "تعذر الاتصال بالمساعد الذكي.");
        setIsSending(false);
        return;
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        timestampLabel: formatNowTimeAr(),
        weatherTip: data.weatherTip ?? null,
        recommendedPlaceId: data.recommendedPlaceId ?? null,
      };

      onAppendMessages(targetThreadId, [aiMsg]);
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم. يرجى التحقق من الشبكة والمحاولة مجدداً.");
    } finally {
      setIsSending(false);
    }
  };

  const todayThreads = threads.filter((t) => t.group === "today");
  const yesterdayThreads = threads.filter((t) => t.group === "yesterday");
  const weekThreads = threads.filter((t) => t.group === "week");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="دردشة ذكية"
    >
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Sliding Bottom Sheet / Modal Container (Stitch 9.html) */}
      <div className="relative z-10 flex flex-col w-full max-w-2xl bg-surface-container-low backdrop-blur-2xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden h-[88dvh] sm:h-[82dvh] border border-outline-variant/40">
        {/* Drag Indicator */}
        <div className="flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-outline-variant/60" />
        </div>

        {/* Sheet Top Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-outline-variant/40 bg-surface-container-low/95 backdrop-blur-md shrink-0">
          {/* Right in RTL: History Drawer Button */}
          <button
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            aria-label="سجل المحادثات"
            className="relative flex items-center justify-center w-11 h-11 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface transition-all active:scale-95 border border-outline-variant/40"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <line x1="3" x2="21" y1="12" y2="12" />
              <line x1="3" x2="21" y1="6" y2="6" />
              <line x1="3" x2="21" y1="18" y2="18" />
            </svg>
            {threads.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary ring-2 ring-surface-container-low" />
            )}
          </button>

          {/* Center: Smart Chat Title */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-container to-primary text-on-primary font-semibold shadow-md shadow-primary-container/30">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" />
              </svg>
            </div>
            <div className="flex flex-col text-right">
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-semibold text-on-surface">دردشة ذكية</h2>
                <span className="text-xs font-medium text-primary">· ذكاء اصطناعي</span>
              </div>
              <span className="text-xs text-outline">
                متصل بالطقس اللحظي لـ{city.name}
              </span>
            </div>
          </div>

          {/* Left in RTL: Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-11 h-11 rounded-full flex items-center justify-center bg-surface-container hover:bg-surface-container-high text-on-surface-variant transition-all active:scale-95 border border-outline-variant/40"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <line x1="18" x2="6" y1="6" y2="18" />
              <line x1="6" x2="18" y1="6" y2="18" />
            </svg>
          </button>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 flex flex-col gap-4 px-5 py-4 overflow-y-auto no-scrollbar">
          {/* Weather Context Strip */}
          <div className="self-center flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface-variant text-xs border border-outline-variant/40 shadow-xs">
            <svg className="w-3.5 h-3.5 text-secondary fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.93V17a1 1 0 0 1-2 0v-.07A8.006 8.006 0 0 1 4.07 13H5a1 1 0 0 1 0-2h-.93A8.006 8.006 0 0 1 11 4.07V5a1 1 0 0 1 2 0v-.93A8.006 8.006 0 0 1 19.93 11H19a1 1 0 0 1 0 2h.93A8.006 8.006 0 0 1 13 16.93z" />
            </svg>
            <span className="tabular-nums">
              اليوم • {city.name}، {formatTempShort(weather.tempC, tempUnit)}{" "}
              {weather.condition}
            </span>
          </div>

          {activeThread?.messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="self-start max-w-[82%] flex flex-col gap-1">
                  <div className="px-4 py-3 rounded-2xl rounded-tr-sm bg-[#5b6cff] text-white text-sm shadow-md shadow-[#5b6cff]/25 leading-relaxed">
                    {msg.text}
                  </div>
                  <span className="text-[11px] text-outline px-1">{msg.timestampLabel}</span>
                </div>
              );
            }

            const linkedPlace = msg.recommendedPlaceId
              ? places.find((p) => p.id === msg.recommendedPlaceId)
              : null;

            return (
              <div key={msg.id} className="self-end max-w-[88%] flex items-start gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <div className="p-3.5 rounded-2xl rounded-tl-sm bg-surface-card border border-outline-variant/40 text-on-surface text-sm shadow-md flex flex-col gap-3">
                    <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                    {msg.weatherTip && (
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-secondary-container/20 flex items-center justify-center text-secondary">
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5z" />
                            </svg>
                          </div>
                          <span className="text-xs sm:text-sm font-semibold text-on-surface">
                            {msg.weatherTip.timeLabel}
                          </span>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-surface-container-highest text-primary text-xs font-semibold border border-primary/20">
                          {msg.weatherTip.tagLabel}
                        </span>
                      </div>
                    )}

                    {linkedPlace && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenPlaceDetails(linkedPlace);
                        }}
                        className="w-full text-right flex items-center gap-3 p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 hover:border-primary/50 transition-colors"
                      >
                        <PlaceImage
                          src={linkedPlace.imageUrl}
                          alt={linkedPlace.name}
                          category={linkedPlace.category}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-outline-variant/30"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-sm font-semibold text-on-surface truncate">
                            {linkedPlace.name}
                          </span>
                          <span className="text-xs text-on-surface-variant truncate mt-0.5 tabular-nums">
                            {linkedPlace.subtitle} • {formatDistanceAr(linkedPlace.distanceKm)}
                          </span>
                          <div className="flex items-center gap-1.5 mt-1">
                            <svg className="w-4 h-4 text-secondary-container fill-current" viewBox="0 0 20 20" aria-hidden="true">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            <span className="text-xs font-semibold text-on-surface tabular-nums">
                              {linkedPlace.rating}
                            </span>
                            <span className="text-xs text-outline tabular-nums">
                              ({linkedPlace.reviewCount} تقييم)
                            </span>
                          </div>
                        </div>
                      </button>
                    )}
                  </div>
                  <span className="text-[11px] text-outline self-end px-1">
                    {msg.timestampLabel}
                  </span>
                </div>

                <div className="w-8 h-8 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0 mt-0.5 border border-primary/30">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5z" />
                  </svg>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="self-end flex items-center gap-2.5">
              <div className="px-4 py-2.5 rounded-2xl rounded-tl-sm bg-surface-card border border-outline-variant/40 flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-primary/70 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                <span className="text-xs text-outline font-medium">
                  المساعد يحلل بيانات الطقس...
                </span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="self-center px-4 py-2.5 rounded-xl bg-error-container/30 border border-error/40 text-error text-xs text-center">
              {errorMsg}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompt Suggestion Chips */}
        <div className="flex items-center gap-2 px-5 py-2.5 overflow-x-auto no-scrollbar border-t border-outline-variant/30 bg-surface-container-low/80 shrink-0">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              disabled={isSending}
              onClick={() => sendMessage(chip.label)}
              className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container hover:bg-surface-container-highest text-on-surface-variant hover:text-on-surface text-xs transition-all border border-outline-variant/40 whitespace-nowrap disabled:opacity-50"
            >
              <span>{chip.label}</span>
            </button>
          ))}
        </div>

        {/* Bottom Input Bar */}
        <div className="px-5 pt-2 pb-4 bg-surface-container-low border-t border-outline-variant/40 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 p-1.5 pr-2 pl-1.5 rounded-2xl bg-surface-container border border-outline-variant/50 focus-within:border-primary transition-all"
          >
            <button
              type="button"
              onClick={() => setInput(`كيف الطقس في ${city.name} الآن وما أفضل مكان قريب؟`)}
              title="إرفاق طقس موقعي الحالي"
              aria-label="طقس موقعي الحالي"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-outline hover:text-primary hover:bg-surface-container-high transition-colors shrink-0"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اسألني عن الطقس أو الأماكن القريبة..."
              className="flex-1 min-w-0 bg-transparent text-on-surface placeholder:text-outline text-sm focus:outline-none py-2 px-1"
            />

            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="إرسال"
              className="w-10 h-10 rounded-xl bg-gradient-to-r from-primary-container to-[#5b6cff] hover:opacity-95 text-white flex items-center justify-center shrink-0 shadow-md shadow-primary-container/30 transition-transform active:scale-95 disabled:opacity-40"
            >
              <svg
                className="w-4 h-4 rtl:rotate-180"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </form>
        </div>

        {/* Slide-Over Chat History Drawer (Right side in RTL) */}
        {isHistoryOpen && (
          <>
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-xs z-30"
              onClick={() => setIsHistoryOpen(false)}
            />
            <aside className="absolute inset-y-0 right-0 w-[84%] max-w-[340px] bg-surface-container-low z-40 shadow-2xl flex flex-col border-l border-outline-variant/40">
              {/* Drawer Header */}
              <div className="flex items-center justify-between p-4 border-b border-outline-variant/40">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary border border-primary/30">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <h3 className="text-base font-semibold text-on-surface">
                    سجل المحادثات
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsHistoryOpen(false)}
                  aria-label="إغلاق السجل"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <line x1="18" x2="6" y1="6" y2="18" />
                    <line x1="6" x2="18" y1="6" y2="18" />
                  </svg>
                </button>
              </div>

              {/* New Chat Button */}
              <div className="p-4 pb-2">
                <button
                  type="button"
                  onClick={() => {
                    onCreateNewThread();
                    setIsHistoryOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-primary-container to-[#5b6cff] text-white text-sm font-semibold shadow-md shadow-primary-container/25 hover:opacity-95 active:scale-[0.98] transition-all"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <line x1="12" x2="12" y1="5" y2="19" />
                    <line x1="5" x2="19" y1="12" y2="12" />
                  </svg>
                  <span>محادثة جديدة</span>
                </button>
              </div>

              {/* Timeline Groups */}
              <div className="flex-1 overflow-y-auto p-4 space-y-5 no-scrollbar">
                {[
                  { label: "اليوم", items: todayThreads, isPrimary: true },
                  { label: "أمس", items: yesterdayThreads, isPrimary: false },
                  { label: "آخر 7 أيام", items: weekThreads, isPrimary: false },
                ].map(
                  (grp) =>
                    grp.items.length > 0 && (
                      <div key={grp.label}>
                        <div className="flex items-center justify-between mb-2 px-1">
                          <span
                            className={`text-xs font-semibold ${
                              grp.isPrimary ? "text-primary" : "text-outline"
                            }`}
                          >
                            {grp.label}
                          </span>
                          <span className="text-[11px] text-outline tabular-nums">
                            {grp.items.length} محادثات
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {grp.items.map((thread) => {
                            const isCurrent = thread.id === activeThread?.id;
                            return (
                              <button
                                key={thread.id}
                                type="button"
                                onClick={() => {
                                  onSelectThread(thread.id);
                                  setIsHistoryOpen(false);
                                }}
                                className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-right transition-colors ${
                                  isCurrent
                                    ? "bg-surface-container border border-primary/40"
                                    : "hover:bg-surface-container border border-transparent hover:border-outline-variant/30"
                                }`}
                              >
                                <div
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isCurrent
                                      ? "bg-surface-container-high text-primary border border-primary/20"
                                      : "bg-surface-container text-outline"
                                  }`}
                                >
                                  <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                  >
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                  </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-medium text-on-surface truncate">
                                    {thread.title}
                                  </div>
                                  <div className="text-[11px] text-outline truncate">
                                    {thread.subtitle}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )
                )}
              </div>

              {/* Drawer Footer */}
              <div className="p-3 border-t border-outline-variant/40 bg-surface-container-low/80 flex items-center justify-between">
                <span className="text-xs text-on-surface-variant">سجل محفوظ محلياً</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllThreads();
                    setIsHistoryOpen(false);
                  }}
                  className="text-xs text-outline hover:text-error transition-colors px-2 py-1"
                >
                  مسح الكل
                </button>
              </div>
            </aside>
          </>
        )}
      </div>
    </div>
  );
}
