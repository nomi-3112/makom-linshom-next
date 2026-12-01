"use client";

import { useEffect, useState } from "react";

// כפתור הרשמה שנצמד לתחתית המסך אחרי שגוללים מעבר לפתיחה, ונעלם כשהטופס על המסך
export default function InOutStickyJoin({
  heroId,
  formId,
  label,
  className,
}: {
  heroId: string;
  formId: string;
  label: string;
  className: string;
}) {
  const [heroVisible, setHeroVisible] = useState(true);
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    const form = document.getElementById(formId);
    if (!hero || !form) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) setHeroVisible(e.isIntersecting);
        if (e.target === form) setFormVisible(e.isIntersecting);
      }
    });
    io.observe(hero);
    io.observe(form);
    return () => io.disconnect();
  }, [heroId, formId]);

  const show = !heroVisible && !formVisible;

  return (
    <div className={className} data-show={show} aria-hidden={!show}>
      <a href={`#${formId}`} tabIndex={show ? 0 : -1}>
        {label}
      </a>
    </div>
  );
}
