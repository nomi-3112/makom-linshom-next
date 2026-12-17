// ההרשמה למחזור ינואר של IN/OUT. ימי ההכנה מתחילים ביום ראשון 27.12.2026.
// נסגרת בשבת 26.12.2026 ב-20:00 (נעמי, 17.12.2026). מהרגע הזה הדף מציג הודעת סגירה וטופס להשארת
// פרטים לסבב הבא, ומי שנרשם אחרי זה לא נכנס לרשימת הנרשמים של האפליקציה.
export const SIGNUP_CLOSES_AT = new Date("2026-12-26T20:00:00+02:00") as Date | null;

export const isSignupClosed = (now: Date = new Date()) => {
  const closesAt = SIGNUP_CLOSES_AT;
  return closesAt !== null && now.getTime() >= closesAt.getTime();
};

// השם של המחזור באפליקציה (challenge.makom-linshom.com). במחזור חדש מחליפים גם כאן
export const SIGNUP_ROUND = "2027-01";
