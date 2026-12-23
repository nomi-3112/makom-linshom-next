"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/copyText";

// הקישור שנשלח לחבר. from=friend מסמן בגיליון ובמייל שההרשמה הגיעה מהזמנה של משתתף
const INVITE_URL = "https://makom-linshom.com/in-out?from=friend";
// הנוסח של נעמי, 23.12.2026
const INVITE_MESSAGE = `רוצה לעשות איתי את האתגר הזה? 30 ימים של שינוי הרגלים, עם קבוצה וליווי יומי, וההשתתפות ללא עלות. אפשר להירשם כאן: ${INVITE_URL}`;
// ווטסאפ נפתח עם ההודעה כתובה, ובוחרים למי לשלוח
const WHATSAPP_SHARE_URL = `https://wa.me/?text=${encodeURIComponent(INVITE_MESSAGE)}`;

// כפתור קטן בתיבה "יחד עם מישהו קרוב" בדף /in-out, שפותח חלון עם שליחה בווטסאפ או העתקת הקישור
const InviteFriend = ({ className }: { className?: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        להזמין מישהו שיעשה איתי את האתגר
      </button>
      {open && <InvitePopup onClose={() => setOpen(false)} />}
    </>
  );
};

const InvitePopup = ({ onClose }: { onClose: () => void }) => {
  const sendRef = useRef<HTMLAnchorElement>(null);
  // "ok" = הועתק, "failed" = ההעתקה נחסמה ואז מציגים את הקישור עצמו לסימון ידני
  const [copied, setCopied] = useState<"" | "ok" | "failed">("");
  const copy = async () => {
    const ok = await copyText(INVITE_URL);
    setCopied(ok ? "ok" : "failed");
    if (ok) setTimeout(() => setCopied(""), 2500);
  };

  useEffect(() => {
    sendRef.current?.focus();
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
        aria-labelledby="invite-popup-title"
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
        <h2
          id="invite-popup-title"
          className="mb-4 px-7 text-[24px] font-bold leading-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          להזמין מישהו לעשות איתך את האתגר
        </h2>
        <p className="mb-2 text-sm opacity-75">זאת ההודעה שתישלח:</p>
        <p
          className="mb-6 rounded-[20px] px-5 py-4 text-right text-[16px] leading-relaxed"
          style={{ background: "#f6f2ea" }}
        >
          רוצה לעשות איתי את האתגר הזה? 30 ימים של שינוי הרגלים, עם קבוצה וליווי יומי, וההשתתפות ללא עלות.
          אפשר להירשם כאן:
          {/* בתצוגה בלי https://, כדי שהקישור ייכנס בשורה אחת. בהודעה עצמה הוא מלא */}
          <span dir="ltr" className="mt-1 block text-right text-[14px]" style={{ wordBreak: "break-all" }}>
            {INVITE_URL.replace("https://", "")}
          </span>
        </p>
        <a
          ref={sendRef}
          href={WHATSAPP_SHARE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-3.5 block rounded-full px-4 py-4 text-lg font-bold text-white"
          style={{ background: "#25a65a" }}
        >
          שליחה בווטסאפ
        </a>
        <button
          type="button"
          onClick={copy}
          className="rounded-full px-5 py-2.5 text-[15px] font-bold"
          style={{ background: "#f6f2ea", color: "#2a2a2a", border: "1px solid #e4dccb" }}
        >
          {copied === "ok" ? "הקישור הועתק ✓" : "העתקת הקישור לדף ההרשמה"}
        </button>
        <p aria-live="polite" className="sr-only">
          {copied === "ok" ? "הקישור הועתק" : ""}
        </p>
        {copied === "failed" && (
          <p className="mt-3 text-sm leading-relaxed" dir="ltr" style={{ userSelect: "all", wordBreak: "break-all" }}>
            {INVITE_URL}
          </p>
        )}
      </div>
    </div>
  );
};

export default InviteFriend;
