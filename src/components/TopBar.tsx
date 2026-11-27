import type { ScreenRoute, UserProfile } from "../types";

interface TopBarProps {
  title: string;
  currentScreen: ScreenRoute;
  onNavigate: (screen: ScreenRoute) => void;
  onBack: () => void;
  user: UserProfile;
  cityName: string;
  onOpenChat: () => void;
}

export function TopBar({
  title,
  currentScreen,
  onNavigate,
  onBack,
  user,
  cityName,
  onOpenChat,
}: TopBarProps) {
  const showBack = currentScreen !== "home";

  return (
    <header className="sticky top-0 inset-x-0 z-40 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/30 pt-safe">
      <div className="max-w-6xl mx-auto h-16 px-5 flex items-center justify-between gap-4">
        {/* Right side in RTL: Profile / Settings + Desktop Nav */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(user.isAuthenticated ? "settings" : "auth-gate")}
            aria-label="الملف الشخصي والإعدادات"
            className="w-11 h-11 rounded-full bg-surface-container-high/90 text-primary flex items-center justify-center hover:bg-surface-variant active:scale-95 transition-all border border-outline-variant/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {user.isAuthenticated ? (
              <span className="text-sm font-bold text-primary">
                {user.name.trim().charAt(0) || "ع"}
              </span>
            ) : (
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="hidden sm:flex items-center gap-2 text-right whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-1"
          >
            <span className="text-lg font-bold text-on-surface">طقس وشات</span>
          </button>
        </div>

        {/* Center: Mobile Title / Desktop Clean Nav Links */}
        <div className="flex-1 flex items-center justify-center min-w-0">
          <h1 className="sm:hidden text-lg font-semibold text-on-surface truncate">
            {title}
          </h1>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden sm:flex items-center gap-6 text-sm font-medium text-on-surface-variant"
          >
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className={`py-2 whitespace-nowrap shrink-0 transition-colors hover:text-on-surface ${
                currentScreen === "home"
                  ? "text-primary font-semibold border-b-2 border-primary"
                  : ""
              }`}
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => onNavigate("location")}
              className={`py-2 whitespace-nowrap shrink-0 transition-colors hover:text-on-surface ${
                currentScreen === "location"
                  ? "text-primary font-semibold border-b-2 border-primary"
                  : ""
              }`}
            >
              المدن والموقع ({cityName})
            </button>
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              className={`py-2 whitespace-nowrap shrink-0 transition-colors hover:text-on-surface ${
                currentScreen === "settings"
                  ? "text-primary font-semibold border-b-2 border-primary"
                  : ""
              }`}
            >
              الإعدادات
            </button>
            {!user.isAuthenticated && (
              <button
                type="button"
                onClick={() => onNavigate("login")}
                className={`py-2 whitespace-nowrap shrink-0 transition-colors hover:text-on-surface ${
                  currentScreen === "login" || currentScreen === "signup"
                    ? "text-primary font-semibold border-b-2 border-primary"
                    : ""
                }`}
              >
                تسجيل الدخول
              </button>
            )}
          </nav>
        </div>

        {/* Left side in RTL: Contextual Back or Location / AI Chat CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenChat}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-primary-container to-[#3a4bdf] text-white text-sm font-semibold shadow-md shadow-primary-container/20 hover:opacity-95 active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5z" />
            </svg>
            <span>دردشة ذكية</span>
          </button>

          {showBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="رجوع"
              className="w-11 h-11 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-high active:scale-95 transition-all border border-outline-variant/30 sm:border-transparent"
            >
              <svg
                className="w-5 h-5 fill-current transform scale-x-[-1]"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("location")}
              aria-label="تغيير الموقع أو المدينة"
              className="sm:hidden w-11 h-11 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-high active:scale-95 transition-all"
            >
              <svg className="w-5 h-5 fill-current text-primary" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
