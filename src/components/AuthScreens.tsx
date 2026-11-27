import { useState } from "react";
import type { ScreenRoute } from "../types";

interface AuthScreensProps {
  mode: "auth-gate" | "login" | "signup";
  onSwitchMode: (mode: ScreenRoute) => void;
  onSuccess: (name: string, email: string) => void;
  onDismiss: () => void;
}

export function AuthScreens({
  mode,
  onSwitchMode,
  onSuccess,
  onDismiss,
}: AuthScreensProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleGoogleAuth = () => {
    onSuccess("عبدالله السعيد", "abdullah@example.com");
  };

  if (mode === "auth-gate") {
    return (
      <div className="relative w-full py-12 px-4 flex items-center justify-center min-h-[calc(100dvh-5rem)]">
        {/* Auth Gate Dialog (Stitch 10.html) */}
        <div className="relative z-10 w-full max-w-sm bg-surface-container-low/95 backdrop-blur-xl rounded-[28px] p-6 shadow-2xl border border-outline-variant/30 flex flex-col items-center text-center">
          {/* Lock + Sparkle Emblem */}
          <div className="relative mb-5 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-surface-container-high text-primary flex items-center justify-center shadow-inner border border-outline-variant/30">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2Zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2Zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2Z" />
              </svg>
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-sm">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m19 9 1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5z" />
              </svg>
            </div>
          </div>

          <h2 className="text-[22px] font-semibold text-on-surface">
            سجّل الدخول للمتابعة
          </h2>
          <p className="text-sm text-on-surface-variant mt-2 mb-6 px-1 leading-relaxed">
            احفظ مدنك المفضلة وتابع محادثاتك الذكية حول الطقس في أي وقت
          </p>

          <div className="w-full flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onSwitchMode("signup")}
              className="w-full rounded-full bg-[#5b6cff] text-white text-sm font-semibold py-3.5 px-6 shadow-md hover:bg-[#4f5ee6] active:scale-[0.98] transition-all flex items-center justify-center gap-2 min-h-[48px]"
            >
              <span>إنشاء حساب جديد</span>
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full rounded-full bg-surface-card text-on-surface border border-outline-variant/40 text-sm font-semibold py-3.5 px-6 shadow-sm hover:bg-surface-container-high active:scale-[0.98] transition-all flex items-center justify-center gap-3 min-h-[48px]"
            >
              <GoogleLogo />
              <span>تسجيل الدخول بجوجل</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSwitchMode("login")}
            className="mt-5 text-sm font-semibold text-primary hover:opacity-80 transition-opacity py-1.5 px-3"
          >
            لدي حساب بالفعل
          </button>

          <button
            type="button"
            onClick={onDismiss}
            className="mt-2 text-xs text-outline hover:text-on-surface transition-colors py-1"
          >
            متابعة التصفح كضيف
          </button>
        </div>
      </div>
    );
  }

  if (mode === "signup") {
    return (
      <div className="w-full max-w-md mx-auto py-6 px-2 flex flex-col gap-5">
        {/* Hero Card (Stitch 11.html) */}
        <div className="relative overflow-hidden rounded-3xl border border-outline-variant/30 bg-surface-container-low/90 p-6 shadow-xl backdrop-blur-md">
          <div className="absolute -top-12 -left-12 h-36 w-36 rounded-full bg-primary-container/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -right-6 h-32 w-32 rounded-full bg-secondary-container/15 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col items-center text-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-container to-inverse-primary text-white shadow-lg shadow-primary-container/25">
              <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4a1 1 0 0 1 1-1h.01a1 1 0 1 1 0 2H13a1 1 0 0 1-1-1Zm6.364 2.05a1 1 0 0 1 1.414 0l.01.01a1 1 0 1 1-1.414 1.414l-.01-.01a1 1 0 0 1 0-1.414ZM21 12a1 1 0 0 1 1-1h.01a1 1 0 1 1 0 2H22a1 1 0 0 1-1-1ZM5.636 6.05a1 1 0 0 1 0 1.414l-.01.01A1 1 0 1 1 4.212 6.06l.01-.01a1 1 0 0 1 1.414 0ZM12 7a5 5 0 0 0-4.9 4.02A4.5 4.5 0 0 0 7.5 20h10a4 4 0 0 0 .86-7.9A5.002 5.002 0 0 0 12 7Z" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-primary mt-1">طقس وشات</span>
            <h2 className="text-[26px] font-semibold text-on-surface">
              إنشاء حساب جديد
            </h2>
            <p className="text-sm text-on-surface-variant max-w-xs">
              انضم إلينا للحصول على توقعات الطقس الذكية ومحادثات فورية دافئة تناسب يومك.
            </p>
          </div>
        </div>

        {/* Signup Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSuccess(name.trim() || "سارة أحمد", email.trim() || "user@example.com");
          }}
          className="flex flex-col gap-4 rounded-3xl border border-outline-variant/30 bg-surface-container-low p-6 shadow-xl"
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface" htmlFor="signup-username">
              اسم المستخدم
            </label>
            <div className="flex items-center rounded-2xl border border-outline-variant/40 bg-surface px-4 py-3 focus-within:border-primary transition-colors">
              <input
                id="signup-username"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: سارة أحمد"
                className="w-full bg-transparent text-base text-on-surface placeholder:text-outline focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface" htmlFor="signup-email">
              البريد الإلكتروني
            </label>
            <div className="flex items-center rounded-2xl border border-outline-variant/40 bg-surface px-4 py-3 focus-within:border-primary transition-colors">
              <input
                id="signup-email"
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-transparent text-right text-base text-on-surface placeholder:text-outline focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface" htmlFor="signup-password">
              كلمة المرور
            </label>
            <div className="flex items-center rounded-2xl border border-outline-variant/40 bg-surface px-4 py-3 focus-within:border-primary transition-colors">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-base text-on-surface placeholder:text-outline focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="إظهار أو إخفاء كلمة المرور"
                className="p-1.5 text-on-surface-variant hover:text-primary transition-colors shrink-0"
              >
                {showPassword ? "إخفاء" : "إظهار"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-inverse-primary hover:opacity-95 text-white py-3.5 px-6 text-base font-semibold shadow-md transition-all active:scale-95 min-h-[48px]"
          >
            <span>إنشاء حساب</span>
          </button>

          <div className="my-1 flex items-center gap-3">
            <div className="h-px flex-1 bg-outline-variant/30" />
            <span className="text-xs text-on-surface-variant">أو</span>
            <div className="h-px flex-1 bg-outline-variant/30" />
          </div>

          <button
            type="button"
            onClick={handleGoogleAuth}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-outline-variant/40 bg-surface-container py-3.5 px-6 text-sm font-semibold text-on-surface shadow-sm hover:bg-surface-container-high transition-all min-h-[48px]"
          >
            <GoogleLogo />
            <span>المتابعة باستخدام جوجل</span>
          </button>
        </form>

        <div className="flex items-center justify-center gap-2 py-1 text-sm">
          <span className="text-on-surface-variant">لدي حساب بالفعل؟</span>
          <button
            type="button"
            onClick={() => onSwitchMode("login")}
            className="font-semibold text-primary hover:underline"
          >
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  // Login Screen (Stitch 12-1 / 12-2)
  return (
    <div className="w-full max-w-md mx-auto py-8 px-2 flex flex-col gap-5">
      <div className="flex flex-col items-center text-center gap-2">
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-surface-elevated shadow-lg border border-outline-variant/30 mb-1">
          <svg className="w-11 h-11" fill="none" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="30" cy="18" fill="#feb300" r="7" />
            <path
              d="M16 38C12.134 38 9 34.866 9 31C9 27.4816 11.597 24.5707 15.0012 24.0722C15.8239 18.9959 20.211 15 25.5 15C31.5751 15 36.5 19.9249 36.5 26C36.5 26.3402 36.4844 26.6767 36.4539 27.0089C38.9984 27.8762 40.5 30.294 40.5 33C40.5 36.3137 37.8137 39 34.5 39L16 38Z"
              fill="#7886ff"
            />
          </svg>
        </div>

        <span className="text-xs font-semibold text-primary">طقس وشات</span>
        <h2 className="text-[28px] font-bold text-on-surface">مرحباً بعودتك</h2>
        <p className="text-sm text-on-surface-variant max-w-xs">
          سجّل دخولك لمتابعة حالة الطقس والدردشة مع مساعدك الذكي
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const derivedName = email.split("@")[0] || "عبدالله السعيد";
          onSuccess(derivedName, email.trim() || "abdullah@example.com");
        }}
        className="flex flex-col gap-4 bg-surface-card border border-outline-variant/30 rounded-2xl p-6 shadow-xl"
      >
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-on-surface" htmlFor="login-email">
            البريد الإلكتروني
          </label>
          <input
            id="login-email"
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full h-12 px-4 rounded-xl bg-surface-elevated border border-outline-variant/40 text-left text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-on-surface" htmlFor="login-password">
              كلمة المرور
            </label>
            <button
              type="button"
              onClick={() =>
                setToastMsg("تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.")
              }
              className="text-xs text-primary hover:underline"
            >
              نسيت كلمة المرور؟
            </button>
          </div>
          <div className="relative flex items-center bg-surface-elevated border border-outline-variant/40 rounded-xl px-4 focus-within:border-primary">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              dir="ltr"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-12 bg-transparent text-left text-sm text-on-surface placeholder:text-outline focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-xs text-on-surface-variant hover:text-primary shrink-0 mr-2"
            >
              {showPassword ? "إخفاء" : "إظهار"}
            </button>
          </div>
        </div>

        {toastMsg && (
          <div className="px-3 py-2 rounded-xl bg-primary/15 text-primary text-xs text-center">
            {toastMsg}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-primary-container hover:opacity-95 text-on-primary-container text-sm font-semibold py-3.5 px-6 rounded-full shadow-lg shadow-primary-container/20 transition-all flex items-center justify-center gap-2 min-h-[48px]"
        >
          <span>تسجيل الدخول</span>
        </button>
      </form>

      <div className="flex items-center gap-3 px-2">
        <div className="h-px flex-1 bg-outline-variant/40" />
        <span className="text-xs text-outline">أو</span>
        <div className="h-px flex-1 bg-outline-variant/40" />
      </div>

      <button
        type="button"
        onClick={handleGoogleAuth}
        className="w-full bg-surface-elevated hover:bg-surface-card border border-outline-variant/40 text-on-surface text-sm font-semibold py-3.5 px-6 rounded-full shadow-sm transition-all flex items-center justify-center gap-3 min-h-[48px]"
      >
        <GoogleLogo />
        <span>المتابعة باستخدام جوجل</span>
      </button>

      <div className="flex items-center justify-center gap-1.5 text-sm">
        <span className="text-on-surface-variant">ليس لديك حساب؟</span>
        <button
          type="button"
          onClick={() => onSwitchMode("signup")}
          className="font-semibold text-primary hover:underline"
        >
          إنشاء حساب جديد
        </button>
      </div>
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg aria-hidden="true" className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
      <path
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        fill="#4285F4"
      />
      <path
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.74-2.49 1.18-4.22 1.18-3.23 0-5.97-2.18-6.95-5.12H1.05v3.14C3.07 21.2 7.24 24 12 24Z"
        fill="#34A853"
      />
      <path
        d="M5.05 14.05c-.25-.74-.39-1.54-.39-2.35s.14-1.61.39-2.35V6.21H1.05C.38 7.55 0 9.03 0 10.6c0 1.57.38 3.05 1.05 4.39l4-2.94Z"
        fill="#FBBC05"
      />
      <path
        d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.24 0 3.07 2.8 1.05 6.81l4 3.14c.98-2.94 3.72-5.2 6.95-5.2Z"
        fill="#EA4335"
      />
    </svg>
  );
}
