"use client";

import { useEffect, useRef, useState } from "react";
import { cleanSource } from "@/lib/signupSource";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const SOURCE_KEY = "inout_from";

// המקור מהקישור (?from=a). נשמר גם לזמן הביקור, למקרה שהדף נטען מחדש בלי הפרמטר
function readSource(): string {
  try {
    const fromUrl = cleanSource(new URLSearchParams(window.location.search).get("from"));
    if (fromUrl) {
      sessionStorage.setItem(SOURCE_KEY, fromUrl);
      return fromUrl;
    }
    return cleanSource(sessionStorage.getItem(SOURCE_KEY));
  } catch {
    return "";
  }
}

// קבוצת הוואטסאפ של מחזור ינואר
const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/BMKCDASSD6p4N3AgGrTpze";
const IDAN_WHATSAPP_URL = "https://wa.me/972507341685";

// מעתיק טקסט. בדפדפנים הפנימיים של אינסטגרם/פייסבוק navigator.clipboard לפעמים חסום, ואז נעזרים בשדה זמני
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const box = document.createElement("textarea");
      box.value = text;
      box.setAttribute("readonly", "");
      box.style.position = "fixed";
      box.style.opacity = "0";
      document.body.appendChild(box);
      box.select();
      box.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      box.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

// nextRound: ההרשמה לסבב הנוכחי נסגרה, הטופס אוסף פרטים לסבב הבא
const PrepWeekSignupForm = ({ nextRound = false }: { nextRound?: boolean }) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [savedForNext, setSavedForNext] = useState(nextRound);
  const [errorText, setErrorText] = useState("");
  const [popupOpen, setPopupOpen] = useState(false);
  // שומר את המקור כבר בכניסה לדף, וקורא אותו שוב בזמן השליחה
  useEffect(() => {
    readSource();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !email) {
      setStatus("error");
      setErrorText("נא למלא את כל השדות");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/prep-week-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, website, source: readSource(), round: nextRound ? "next" : "current" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "שליחה נכשלה");
      }
      // אם ההרשמה נסגרה בזמן שהדף היה פתוח, השרת רושם לסבב הבא
      const forNext = nextRound || data.round === "next";
      setSavedForNext(forNext);
      setStatus("success");
      // מטא סופרת ליד רק אחרי שההרשמה נשמרה בהצלחה
      window.fbq?.("track", "Lead", { content_name: "IN/OUT signup" });
      // חלון קופץ עם ההזמנה לקבוצה, כדי שאף אחד לא יפספס אותה
      if (!forNext) setPopupOpen(true);
    } catch (err) {
      setStatus("error");
      setErrorText(err instanceof Error ? err.message : "שליחה נכשלה, נסו שוב");
    }
  };

  // הטופס יושב בתוך הקלף הירוק הכהה בדף /in-out
  const goldButton =
    "w-full flex justify-center items-center px-6 py-4 rounded-full text-lg font-bold transition-transform duration-200 hover:-translate-y-0.5";
  const goldStyle = {
    background: "linear-gradient(90deg, #F7C75F, #EEA942)",
    color: "#2a2a2a",
  };

  if (status === "success" && savedForNext) {
    return (
      <div className="text-center space-y-4" role="status">
        <p className="text-base leading-relaxed">
          קיבלנו את הפרטים. נעדכן אותך כשייפתח הסבב הבא.
        </p>
        <p className="text-sm opacity-85">
          יש שאלה? אפשר לכתוב לעידן ישירות{" "}
          <a href={IDAN_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="underline">
            בוואטסאפ
          </a>
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <>
        <div className="text-center space-y-5" role="status">
          <p className="text-base leading-relaxed">
            נרשמת למחזור ינואר. ימי ההכנה מתחילים ביום ראשון 27.12, וכל התכנים יגיעו בקבוצת הוואטסאפ של
            האתגר.
          </p>
          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={goldButton}
            style={goldStyle}
          >
            הצטרפות לקבוצת הוואטסאפ
          </a>
          <p className="text-sm opacity-85">
            יש שאלה? אפשר לכתוב לעידן ישירות{" "}
            <a href={IDAN_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="underline">
              בוואטסאפ
            </a>
          </p>
        </div>
        {popupOpen && <JoinGroupPopup onClose={() => setPopupOpen(false)} />}
      </>
    );
  }

  const inputClass =
    "w-full px-5 py-3.5 rounded-[22px] border-0 text-base text-right outline-none focus:ring-2 focus:ring-[#F7C75F]";
  const inputStyle = { background: "#fff", color: "var(--color-foreground)" };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        autoComplete="off"
        tabIndex={-1}
        className="hidden"
        aria-hidden="true"
      />

      <input
        type="text"
        placeholder="שם מלא"
        aria-label="שם מלא"
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className={inputClass}
        style={inputStyle}
      />

      <input
        type="tel"
        placeholder="טלפון"
        aria-label="טלפון"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className={inputClass}
        style={inputStyle}
      />

      <input
        type="email"
        placeholder="כתובת מייל"
        aria-label="כתובת מייל"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={inputClass}
        style={inputStyle}
      />

      {status === "error" && (
        <p className="text-sm text-center font-medium" style={{ color: "#FFD9C7" }} role="alert">
          {errorText}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className={`${goldButton} mt-2 disabled:opacity-60`}
        style={goldStyle}
      >
        {status === "loading" ? "שולח..." : nextRound ? "עדכנו אותי על הסבב הבא" : "אני רוצה להצטרף"}
      </button>

      <p className="text-xs text-center leading-relaxed pt-1 opacity-80">
        בהרשמה אני מאשר/ת את{" "}
        <a
          href="https://docs.google.com/document/d/1AHgzI8DzwfXdRq8-CVW6Vtog1NMwFGAb/edit"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          מדיניות הפרטיות
        </a>
      </p>
    </form>
  );
};

// חלון שקופץ מיד אחרי ההרשמה: מאשר אותה ומזמין להצטרף לקבוצת הוואטסאפ
const JoinGroupPopup = ({ onClose }: { onClose: () => void }) => {
  const joinRef = useRef<HTMLAnchorElement>(null);
  // "ok" = הועתק, "failed" = ההעתקה נחסמה ואז מציגים את הקישור עצמו לסימון ידני
  const [copied, setCopied] = useState<"" | "ok" | "failed">("");
  const copy = async () => {
    const ok = await copyText(WHATSAPP_GROUP_URL);
    setCopied(ok ? "ok" : "failed");
    if (ok) setTimeout(() => setCopied(""), 2500);
  };

  useEffect(() => {
    joinRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(30, 32, 28, 0.55)" }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-popup-title"
        className="relative w-full max-w-[400px] rounded-[30px] bg-white px-6 pt-9 pb-7 text-center shadow-2xl"
        style={{ color: "var(--color-foreground)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="סגירה"
          className="absolute top-3.5 left-4 grid h-9 w-9 place-items-center rounded-full text-base"
          style={{ background: "#f6f2ea", color: "#3a3a3a" }}
        >
          ✕
        </button>
        <div
          className="mx-auto mb-4 grid h-[60px] w-[60px] place-items-center rounded-full"
          style={{ background: "hsl(140 20% 32% / 0.12)" }}
          aria-hidden="true"
        >
          <svg width="28" height="28" viewBox="0 0 16 16">
            <path d="M3 8.5l3.2 3L13 4.8" fill="none" stroke="#41624c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 id="join-popup-title" className="mb-3.5 text-[28px] font-bold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
          נרשמת למחזור ינואר
        </h2>
        <p className="mb-2 text-[17px] leading-relaxed">ימי ההכנה מתחילים ביום ראשון 27.12.</p>
        <p className="text-[17px] leading-relaxed">
          כל התכנים יגיעו בקבוצת הוואטסאפ של האתגר, ולכן חשוב להצטרף אליה עכשיו.
        </p>
        <a
          ref={joinRef}
          href={WHATSAPP_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 mb-3.5 block rounded-full px-4 py-4 text-lg font-bold text-white"
          style={{ background: "#25a65a" }}
        >
          הצטרפות לקבוצת הוואטסאפ
        </a>
        <p className="mb-3 text-sm leading-relaxed opacity-85">
          אם הקישור לא נפתח (למשל בווטסאפ עסקי): אפשר לשלוח את הקישור לעצמך בתוך הווטסאפ שבו רוצים להצטרף
          וללחוץ עליו משם, או לכתוב לנו ונצרף אותך.
        </p>
        <button
          type="button"
          onClick={copy}
          className="mb-4 rounded-full px-5 py-2.5 text-[15px] font-bold"
          style={{ background: "#f6f2ea", color: "#2a2a2a", border: "1px solid #e4dccb" }}
        >
          {copied === "ok" ? "הקישור הועתק ✓" : "העתקת הקישור לקבוצה"}
        </button>
        <p aria-live="polite" className="sr-only">
          {copied === "ok" ? "הקישור הועתק" : ""}
        </p>
        {copied === "failed" && (
          <p className="mb-3 text-sm leading-relaxed" dir="ltr" style={{ userSelect: "all", wordBreak: "break-all" }}>
            {WHATSAPP_GROUP_URL}
          </p>
        )}
        <p className="text-sm opacity-85">
          יש שאלה? אפשר לכתוב לעידן ישירות{" "}
          <a href={IDAN_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="underline">
            בוואטסאפ
          </a>
        </p>
      </div>
    </div>
  );
};

export default PrepWeekSignupForm;
