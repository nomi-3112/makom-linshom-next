// ההרשמה למחזור ינואר של IN/OUT פתוחה. ימי ההכנה מתחילים ביום ראשון 27.12.2026.
// אין עדיין מועד סגירה. כשיוחלט, לשים כאן תאריך (למשל new Date("2026-12-26T22:00:00+02:00")),
// ומהרגע הזה הדף יציג הודעת סגירה וטופס להשארת פרטים לסבב הבא.
export const SIGNUP_CLOSES_AT = null as Date | null;

export const isSignupClosed = (now: Date = new Date()) => {
  const closesAt = SIGNUP_CLOSES_AT;
  return closesAt !== null && now.getTime() >= closesAt.getTime();
};

// השם של המחזור באפליקציה (challenge.makom-linshom.com). במחזור חדש מחליפים גם כאן
export const SIGNUP_ROUND = "2027-01";
