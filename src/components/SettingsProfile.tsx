import { useState } from "react";
import type {
  AppSettings,
  ChatStyle,
  CityOption,
  ThemeMode,
  UserProfile,
} from "../types";

interface SettingsProfileProps {
  user: UserProfile;
  settings: AppSettings;
  cities: CityOption[];
  selectedCityId: string;
  chatCount: number;
  onUpdateUser: (patch: Partial<UserProfile>) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSelectCity: (city: CityOption) => void;
  onClearChatHistory: () => void;
  onLogout: () => void;
  onOpenAuth: () => void;
}

export function SettingsProfile({
  user,
  settings,
  cities,
  selectedCityId,
  chatCount,
  onUpdateUser,
  onUpdateSettings,
  onSelectCity,
  onClearChatHistory,
  onLogout,
  onOpenAuth,
}: SettingsProfileProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);
  const [infoModal, setInfoModal] = useState<"privacy" | "help" | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 2400);
  };

  const activeAlertsCount = settings.rainAlerts ? 2 : 0;

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto pb-12 space-y-5">
      {feedbackMsg && (
        <div className="sticky top-20 z-30 self-center px-4 py-2.5 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold shadow-lg">
          {feedbackMsg}
        </div>
      )}

      {/* Profile Card (Matches Stitch ________.html) */}
      <div className="relative overflow-hidden rounded-2xl bg-surface-container-low border border-outline-variant/30 p-5 shadow-xl">
        <div className="absolute -top-16 -left-16 w-44 h-44 rounded-full bg-primary-container/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-36 h-36 rounded-full bg-secondary-container/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary to-primary-container p-0.5 shadow-lg shadow-primary-container/30">
                <div className="w-full h-full rounded-full bg-surface-base flex items-center justify-center">
                  <span className="text-[22px] text-primary font-bold select-none">
                    {user.isAuthenticated ? user.name.trim().charAt(0) || "ع" : "ض"}
                  </span>
                </div>
              </div>
              {user.isAuthenticated && (
                <div
                  className="absolute -bottom-1 -left-1 bg-secondary-container text-on-secondary-container w-6 h-6 rounded-full flex items-center justify-center shadow-md"
                  title="عضو مميز"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                  </svg>
                </div>
              )}
            </div>

            <div className="min-w-0 flex flex-col">
              <div className="flex items-center gap-2">
                <h2 className="text-lg text-on-surface font-bold truncate">
                  {user.isAuthenticated ? user.name : "مستخدم ضيف"}
                </h2>
                {user.isAuthenticated && (
                  <span className="text-xs font-medium text-secondary">
                    · {user.tierLabel}
                  </span>
                )}
              </div>
              <span className="text-sm text-on-surface-variant truncate mt-0.5" dir="ltr">
                {user.isAuthenticated ? user.email : "سجّل الدخول لحفظ بياناتك"}
              </span>
            </div>
          </div>

          {user.isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                setEditName(user.name);
                setEditEmail(user.email);
                setEditingProfile((prev) => !prev);
              }}
              aria-label="تعديل الملف الشخصي"
              className="w-10 h-10 rounded-full bg-surface-card border border-outline-variant/30 hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-all active:scale-90 shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold shrink-0"
            >
              دخول
            </button>
          )}
        </div>

        {/* Inline Edit Profile Form */}
        {editingProfile && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateUser({
                name: editName.trim() || user.name,
                email: editEmail.trim() || user.email,
              });
              setEditingProfile(false);
              showToast("تم تحديث الملف الشخصي بنجاح");
            }}
            className="mt-4 pt-4 border-t border-outline-variant/30 flex flex-col gap-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="الاسم"
                className="px-3.5 py-2.5 rounded-xl bg-surface-card border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
              <input
                type="email"
                dir="ltr"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                placeholder="Email"
                className="px-3.5 py-2.5 rounded-xl bg-surface-card border border-outline-variant/40 text-sm text-on-surface text-right focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="px-4 py-2 rounded-full text-xs text-on-surface-variant hover:bg-surface-card"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold"
              >
                حفظ التغييرات
              </button>
            </div>
          </form>
        )}

        {/* 3 Mini Stat Boxes */}
        <div className="grid grid-cols-3 gap-2.5 mt-5">
          <div className="rounded-xl bg-surface-card border border-outline-variant/25 p-3 flex flex-col items-center justify-center text-center">
            <span className="text-base text-on-surface font-bold tabular-nums">
              {user.savedCityIds.length}
            </span>
            <span className="text-xs text-on-surface-variant mt-0.5">مدن محفوظة</span>
          </div>
          <div className="rounded-xl bg-surface-card border border-outline-variant/25 p-3 flex flex-col items-center justify-center text-center">
            <span className="text-base text-on-surface font-bold tabular-nums">
              {123 + chatCount}
            </span>
            <span className="text-xs text-on-surface-variant mt-0.5">محادثة ذكية</span>
          </div>
          <div className="rounded-xl bg-surface-card border border-outline-variant/25 p-3 flex flex-col items-center justify-center text-center">
            <span className="text-base text-on-surface font-bold tabular-nums">
              {activeAlertsCount}
            </span>
            <span className="text-xs text-on-surface-variant mt-0.5">تنبيهات نشطة</span>
          </div>
        </div>
      </div>

      {/* Saved Cities Quick Switcher */}
      <div className="flex flex-col space-y-2.5">
        <h3 className="text-base text-on-surface font-semibold px-1">المدن المحفوظة</h3>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {cities.map((c) => {
            const isSaved = user.savedCityIds.includes(c.id);
            const isSelected = c.id === selectedCityId;
            return (
              <div
                key={c.id}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border shrink-0 transition-all ${
                  isSelected
                    ? "bg-primary/15 border-primary text-on-surface"
                    : "bg-surface-container-low border-outline-variant/30 text-on-surface-variant"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectCity(c);
                    showToast(`تم اختيار مدينة ${c.name}`);
                  }}
                  className="text-sm font-medium whitespace-nowrap"
                >
                  {c.name}
                </button>
                <button
                  type="button"
                  aria-label={isSaved ? `إزالة ${c.name} من المحفوظة` : `حفظ ${c.name}`}
                  onClick={() => {
                    const nextIds = isSaved
                      ? user.savedCityIds.filter((id) => id !== c.id)
                      : [...user.savedCityIds, c.id];
                    onUpdateUser({ savedCityIds: nextIds });
                  }}
                  className={`text-xs ${isSaved ? "text-secondary" : "text-outline hover:text-primary"}`}
                >
                  {isSaved ? "★" : "☆"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 1: Weather & Alerts */}
      <div className="flex flex-col space-y-3">
        <h3 className="text-base text-on-surface font-semibold px-1">
          إعدادات الطقس والتنبيهات
        </h3>
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/30 p-4 space-y-4 shadow-sm">
          {/* Temperature Unit */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-sm text-on-surface font-medium">وحدة قياس الحرارة</span>
              <span className="text-xs text-on-surface-variant">
                التبديل بين الدرجة المئوية والفهرنهايت
              </span>
            </div>
            <div
              className="inline-flex p-1 rounded-full bg-surface border border-outline-variant/30 shrink-0"
              role="radiogroup"
              aria-label="وحدة قياس الحرارة"
            >
              <button
                type="button"
                onClick={() => onUpdateSettings({ tempUnit: "c" })}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  settings.tempUnit === "c"
                    ? "bg-primary-container text-on-primary-container shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                C° مئوية
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ tempUnit: "f" })}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  settings.tempUnit === "f"
                    ? "bg-primary-container text-on-primary-container shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                F° فهرنهايت
              </button>
            </div>
          </div>

          {/* Auto GPS */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col">
              <span className="text-sm text-on-surface font-medium">
                تحديد الموقع التلقائي (GPS)
              </span>
              <span className="text-xs text-on-surface-variant">
                تحديث الطقس بحسب موقعك الراهن بدقة
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoGps}
              onClick={() => onUpdateSettings({ autoGps: !settings.autoGps })}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                settings.autoGps
                  ? "bg-primary-container justify-end"
                  : "bg-surface-variant justify-start"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-md block" />
            </button>
          </div>

          {/* Rain & Weather Alerts */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col">
              <span className="text-sm text-on-surface font-medium">
                تنبيهات الطقس والأمطار المفاجئة
              </span>
              <span className="text-xs text-on-surface-variant">
                إشعارات فورية بالتقلبات والفرص المطرية
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.rainAlerts}
              onClick={() => onUpdateSettings({ rainAlerts: !settings.rainAlerts })}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                settings.rainAlerts
                  ? "bg-primary-container justify-end"
                  : "bg-surface-variant justify-start"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-md block" />
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: Smart Climate Assistant */}
      <div className="flex flex-col space-y-3">
        <h3 className="text-base text-on-surface font-semibold px-1">
          المساعد المناخي الذكي
        </h3>
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/30 p-4 space-y-4 shadow-sm">
          <div className="flex flex-col gap-2">
            <span className="text-sm text-on-surface font-medium">
              أسلوب المحادثة والإجابات
            </span>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-surface border border-outline-variant/30">
              {(
                [
                  { id: "concise", label: "مختصرة وذكية" },
                  { id: "detailed", label: "تفصيلية" },
                  { id: "friendly", label: "ودودة" },
                ] as { id: ChatStyle; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ chatStyle: opt.id })}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    settings.chatStyle === opt.id
                      ? "bg-primary-container text-on-primary-container shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col">
              <span className="text-sm text-on-surface font-medium">
                سجل المحادثات الذكية
              </span>
              <span className="text-xs text-on-surface-variant">
                الاحتفاظ بأسئلتك المناخية وتوصيات الملابس
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClearChatHistory();
                showToast("تم مسح سجل المحادثات الذكية");
              }}
              className="px-3.5 py-2 rounded-full bg-error-container/30 border border-error/30 text-error hover:bg-error-container/50 text-xs font-semibold transition-all active:scale-95 shrink-0"
            >
              مسح السجل
            </button>
          </div>
        </div>
      </div>

      {/* Section 3: Appearance & App */}
      <div className="flex flex-col space-y-3">
        <h3 className="text-base text-on-surface font-semibold px-1">المظهر والتطبيق</h3>
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/30 p-4 space-y-4 shadow-sm">
          <div className="flex flex-col space-y-2.5">
            <span className="text-sm text-on-surface font-medium">سمة الواجهة</span>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-surface border border-outline-variant/30">
              {(
                [
                  { id: "light", label: "فاتح" },
                  { id: "dark", label: "داكن" },
                  { id: "auto", label: "تلقائي" },
                ] as { id: ThemeMode; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: t.id })}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                    settings.theme === t.id
                      ? "bg-primary-container text-on-primary-container shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col">
              <span className="text-sm text-on-surface font-medium">لغة التطبيق</span>
              <span className="text-xs text-on-surface-variant">العربية (الافتراضية)</span>
            </div>
            <span className="text-xs text-primary font-semibold">العربية</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col">
              <span className="text-sm text-on-surface font-medium">
                مساحة التخزين المؤقت
              </span>
              <span className="text-xs text-on-surface-variant tabular-nums">
                {settings.cacheMb === 0
                  ? "0 ميجابايت (تم التفريغ)"
                  : `${settings.cacheMb} ميجابايت مستخدمة`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onUpdateSettings({ cacheMb: 0 });
                showToast("تم تفريغ التخزين المؤقت");
              }}
              className="px-3.5 py-2 rounded-full bg-surface-card hover:bg-surface-container-high text-on-surface border border-outline-variant/30 text-xs font-semibold transition-all active:scale-95"
            >
              تفريغ
            </button>
          </div>
        </div>
      </div>

      {/* Section 4: Support & Account */}
      <div className="flex flex-col space-y-3">
        <h3 className="text-base text-on-surface font-semibold px-1">الدعم والحساب</h3>
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/30 divide-y divide-outline-variant/20 overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => setInfoModal("privacy")}
            className="w-full flex items-center justify-between p-4 hover:bg-surface-card/60 transition-colors text-right"
          >
            <span className="text-sm text-on-surface font-medium">
              سياسة الخصوصية وشروط الخدمة
            </span>
            <span className="text-xs text-outline">عرض</span>
          </button>

          <button
            type="button"
            onClick={() => setInfoModal("help")}
            className="w-full flex items-center justify-between p-4 hover:bg-surface-card/60 transition-colors text-right"
          >
            <span className="text-sm text-on-surface font-medium">
              مركز المساعدة وملاحظاتك
            </span>
            <span className="text-xs text-outline">عرض</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              try {
                if (navigator.share) {
                  await navigator.share({
                    title: "طقس وشات",
                    text: "تطبيق طقس وشات للطقس اللحظي والأماكن القريبة",
                    url: window.location.href,
                  });
                } else {
                  await navigator.clipboard.writeText(window.location.href);
                  showToast("تم نسخ رابط التطبيق للمشاركة");
                }
              } catch {
                showToast("تم تجهيز رابط المشاركة");
              }
            }}
            className="w-full flex items-center justify-between p-4 hover:bg-surface-card/60 transition-colors text-right"
          >
            <span className="text-sm text-on-surface font-medium">
              مشاركة التطبيق مع الأصدقاء
            </span>
            <span className="text-xs text-primary">مشاركة</span>
          </button>
        </div>

        {user.isAuthenticated && (
          <button
            type="button"
            onClick={onLogout}
            className="w-full py-3.5 px-4 rounded-2xl bg-error-container/20 border border-error/30 hover:bg-error-container/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-error text-sm font-semibold min-h-[48px]"
          >
            <span>تسجيل الخروج من الحساب</span>
          </button>
        )}
      </div>

      {/* Friendly Footer */}
      <div className="pt-3 pb-2 flex flex-col items-center justify-center text-center space-y-1">
        <div className="flex items-center gap-1.5 text-on-surface-variant text-xs">
          <span className="font-semibold text-primary">طقس وشات</span>
          <span>•</span>
          <span>الإصدار 1.2.0</span>
        </div>
        <span className="text-xs text-outline">
          تم التصميم بواسطة م/مصعب الجعشني ❤️
        </span>
      </div>

      {/* Simple Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-5"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-card border border-outline-variant/40 p-6 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-lg font-semibold text-on-surface">
              {infoModal === "privacy"
                ? "سياسة الخصوصية وشروط الخدمة"
                : "مركز المساعدة"}
            </h4>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {infoModal === "privacy"
                ? "يستخدم تطبيق طقس وشات بيانات موقعك الجغرافي فقط لعرض حالة الطقس اللحظية واقتراح الأماكن القريبة في مدينتك، مع حفظ تفضيلاتك محلياً بأمان تام."
                : "يمكنك استخدام الدردشة الذكية للاستفسار عن أفضل أوقات المشي، توقعات الطقس، والمقاهي والمطاعم القريبة، كما يمكنك تعديل نطاق البحث من الشاشة الرئيسية."}
            </p>
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full py-2.5 rounded-full bg-primary-container text-on-primary-container text-sm font-semibold"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
