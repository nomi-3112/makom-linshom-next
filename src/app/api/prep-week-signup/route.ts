import { NextResponse } from "next/server";
import { Resend } from "resend";
import { isSignupClosed, SIGNUP_ROUND } from "@/lib/inOutRound";
import { cleanSource, sourceLabel } from "@/lib/signupSource";

const resend = new Resend(process.env.RESEND_API_KEY);

const NOTIFY = ["nzah311296@gmail.com", "eidanpeleg@gmail.com"];

// שורה בגוגל שיטס, דרך סקריפט גוגל שמחובר לגיליון (doPost)
async function addToSheet(name: string, phone: string, email: string) {
  const url = process.env.SHEETS_WEBHOOK_URL;
  if (!url) throw new Error("SHEETS_WEBHOOK_URL is not set");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ secret: process.env.SHEETS_WEBHOOK_SECRET, name, phone, email }),
  });
  const text = await res.text();
  if (!res.ok || text.trim() !== "ok") throw new Error(`Sheet webhook answered: ${text.slice(0, 200)}`);
}

async function notifyByEmail(name: string, phone: string, email: string, nextRound: boolean, source: string) {
  const sourceLine = source
    ? `מקור: ${sourceLabel(source)} (from=${source})`
    : "מקור: לא הגיע מקישור של מודעה";
  const subjectSource = source ? ` · מקור ${sourceLabel(source)}` : "";
  const { error } = await resend.emails.send({
    from: "מקום לנשום <idan@makom-linshom.com>",
    to: NOTIFY,
    replyTo: email,
    subject: nextRound
      ? `IN/OUT, רשימה לסבב הבא: ${name}${subjectSource}`
      : `הרשמה למחזור ינואר של IN/OUT: ${name}${subjectSource}`,
    text: nextRound
      ? `מישהו השאיר פרטים לסבב הבא של אתגר ההרגלים (ההרשמה למחזור ינואר סגורה):\n\nשם: ${name}\nטלפון: ${phone}\nמייל: ${email}\n${sourceLine}`
      : `הרשמה חדשה למחזור ינואר של אתגר ההרגלים:\n\nשם: ${name}\nטלפון: ${phone}\nמייל: ${email}\n${sourceLine}`,
  });
  if (error) throw error;
}

const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/BMKCDASSD6p4N3AgGrTpze";
// עזרה למי שהקישור לא נפתח לו (ווטסאפ עסקי). הנוסח של נעמי, 19.12.2026
const GROUP_LINK_HELP =
  "אם הקישור לא נפתח (למשל בווטסאפ עסקי): אפשר לשלוח את הקישור לעצמך בתוך הווטסאפ שבו רוצים להצטרף וללחוץ עליו משם, או לכתוב לנו ונצרף אותך. זה הקישור להעתקה:";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// אישור הרשמה למי שנרשמה (רק למחזור הנוכחי; מי שהשאירה פרטים לסבב הבא לא מקבלת הזמנה לקבוצה של ינואר)
async function confirmToSubscriber(name: string, email: string) {
  const text = `היי ${name},

נרשמת לאתגר IN/OUT לשינוי הרגלים, ואנחנו שמחים שבחרת להצטרף.

ימי ההכנה מתחילים ביום ראשון 27.12. כל התכנים יגיעו בקבוצת הוואטסאפ של האתגר, ולכן כדאי להצטרף אליה כבר עכשיו:
${WHATSAPP_GROUP_URL}

${GROUP_LINK_HELP}
${WHATSAPP_GROUP_URL}

נשמח לענות לכל שאלה, אפשר להשיב למייל הזה.

עידן ונעמי
מקום לנשום`;
  const html = `<div dir="rtl" style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.7;color:#2a2a2a;max-width:520px;margin:0 auto;text-align:right">
<p>היי ${escapeHtml(name)},</p>
<p>נרשמת לאתגר IN/OUT לשינוי הרגלים, ואנחנו שמחים שבחרת להצטרף.</p>
<p>ימי ההכנה מתחילים ביום ראשון 27.12. כל התכנים יגיעו בקבוצת הוואטסאפ של האתגר, ולכן כדאי להצטרף אליה כבר עכשיו:</p>
<p style="text-align:center;margin:28px 0"><a href="${escapeHtml(WHATSAPP_GROUP_URL)}" style="background:#EEA942;color:#2a2a2a;text-decoration:none;font-weight:bold;padding:13px 28px;border-radius:999px;display:inline-block">הצטרפות לקבוצת הוואטסאפ</a></p>
<p style="font-size:14px;color:#555">${GROUP_LINK_HELP}<br><span dir="ltr" style="word-break:break-all">${escapeHtml(WHATSAPP_GROUP_URL)}</span></p>
<p>נשמח לענות לכל שאלה, אפשר להשיב למייל הזה.</p>
<p>עידן ונעמי<br>מקום לנשום</p>
</div>`;
  const { error } = await resend.emails.send({
    from: "מקום לנשום <idan@makom-linshom.com>",
    to: email,
    replyTo: "eidanpeleg@gmail.com",
    subject: "נרשמת לאתגר IN/OUT לשינוי הרגלים",
    text,
    html,
  });
  if (error) throw error;
}

// רק מי שנרשמו לאתגר יכולים להירשם לאפליקציה, לכן כל הרשמה עוברת לרשימה שלה (מסלול /api/signups בפרויקט האפליקציה)
async function addToApp(name: string, phone: string, email: string) {
  const send = async () => {
    const res = await fetch("https://challenge.makom-linshom.com/api/signups", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.SIGNUPS_KEY ?? ""}` },
      body: JSON.stringify({ round: SIGNUP_ROUND, name, phone, email }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`App answered ${res.status}`);
  };
  try {
    await send().catch(send);
  } catch (e) {
    // ההרשמה עצמה נשמרה בגיליון ובמייל. רק צריך להוסיף את השם לאפליקציה ביד
    await resend.emails.send({
      from: "מקום לנשום <idan@makom-linshom.com>",
      to: NOTIFY[0],
      subject: `להוסיף ידנית לאפליקציה: ${name}`,
      text: `ההרשמה של ${name} (${email}) נקלטה כרגיל, אבל לא עברה לרשימת הנרשמים של האפליקציה. אפשר להוסיף ידנית בדף הניהול: https://challenge.makom-linshom.com/admin#access`,
    });
    throw e;
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, phone, email, website, round } = body;
  const source = cleanSource(body.source);
  // אחרי מועד הסגירה כל פנייה נרשמת לסבב הבא, גם אם הדף נטען לפני הסגירה
  const nextRound = round === "next" || isSignupClosed();

  // Honeypot: בוטים ממלאים את השדה הנסתר הזה, בני אדם לא רואים אותו
  if (website) {
    return NextResponse.json({ success: true });
  }

  if (!name || !phone || !email) {
    return NextResponse.json(
      { success: false, error: "נא למלא את כל השדות" },
      { status: 400 }
    );
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return NextResponse.json(
      { success: false, error: "כתובת מייל לא תקינה" },
      { status: 400 }
    );
  }

  // מספיק שאחד מהשניים הצליח כדי שההרשמה לא תלך לאיבוד
  // הלשונית הראשית בגיליון שייכת למשתתפי פיילוט 2. כל ההרשמות מעכשיו (מחזור ינואר, ומי שישאיר פרטים
  // אחרי שההרשמה לינואר תיסגר) מקבלות את הסימון, וסקריפט הגיליון מעביר אותן ללשונית "סבב הבא - מתעניינים"
  // המקור נכתב ליד השם (למשל "דנה (מקור: א)"), כי סקריפט הגיליון רושם רק תאריך, שם, טלפון ומייל
  const sheetName = `[סבב הבא] ${name}${source ? ` (מקור: ${sourceLabel(source)})` : ""}`;
  const [sheet, mail, confirm, app] = await Promise.allSettled([
    addToSheet(sheetName, phone, email),
    notifyByEmail(name, phone, email, nextRound, source),
    nextRound ? Promise.resolve() : confirmToSubscriber(name, email),
    nextRound ? Promise.resolve() : addToApp(name, phone, email),
  ]);
  if (sheet.status === "rejected") console.error("Sheet append failed:", sheet.reason);
  if (mail.status === "rejected") console.error("Resend send failed:", mail.reason);
  // כישלון באישור למשתתפת לא מפיל את ההרשמה (הפרטים כבר אצלנו)
  if (confirm.status === "rejected") console.error("Confirmation email failed:", confirm.reason);
  if (app.status === "rejected") console.error("Adding to the app's signup list failed:", app.reason);

  if (sheet.status === "rejected" && mail.status === "rejected") {
    return NextResponse.json(
      { success: false, error: "שליחה נכשלה, נסו שוב" },
      { status: 500 }
    );
  }
  return NextResponse.json({ success: true, round: nextRound ? "next" : "current" });
}
