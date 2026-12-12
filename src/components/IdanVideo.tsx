"use client";

import { useEffect, useRef, useState } from "react";
import s from "./IdanVideo.module.css";

// הסרטון של עידן בדף ההרשמה: מתנגן לבד בלי קול (יש כתוביות) כשהוא על המסך,
// ולחיצה מפעילה את הקול מההתחלה. הקובץ לא נטען לפני שמתקרבים אליו, כדי שהדף יישאר מהיר.
export default function IdanVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [withSound, setWithSound] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // React לא תמיד מסמן muted בטעינה, ובלי זה הדפדפן חוסם ניגון אוטומטי
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!pausedByUser.current && !v.ended && !(still && v.muted)) v.play().catch(() => {});
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  function onTap() {
    const v = ref.current;
    if (!v) return;
    if (!withSound) {
      v.muted = false;
      v.currentTime = 0;
      setWithSound(true);
    } else if (!v.paused) {
      pausedByUser.current = true;
      v.pause();
      return;
    }
    pausedByUser.current = false;
    v.play().catch(() => {});
  }

  const label = !withSound ? "להפעלה עם קול" : playing ? "עצירת הסרטון" : "המשך הסרטון";

  return (
    <div className={s.frame}>
      <video
        ref={ref}
        className={s.video}
        src={src}
        poster={poster}
        muted
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" className={s.tap} onClick={onTap} aria-label={label}>
        {!withSound ? (
          <span className={s.sound}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
              <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            להפעלה עם קול
          </span>
        ) : (
          !playing && (
            <span className={s.play}>
              <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
              </svg>
            </span>
          )
        )}
      </button>
    </div>
  );
}
