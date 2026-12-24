import type { Metadata } from "next";
import Image from "next/image";
import PrepWeekSignupForm from "@/components/PrepWeekSignupForm";
import InOutLogo from "@/components/InOutLogo";
import InOutStickyJoin from "@/components/InOutStickyJoin";
import IdanVideo from "@/components/IdanVideo";
import InviteFriend from "@/components/InviteFriend";
import MetaPixel from "@/components/MetaPixel";
import { connection } from "next/server";
import { isSignupClosed } from "@/lib/inOutRound";
import s from "./in-out.module.css";

export const metadata: Metadata = {
  title: "IN/OUT: חודש של שינוי הרגלים | מקום לנשום",
  description:
    "ההרשמה למחזור ינואר פתוחה. ימי הכנה ודיוק מ-27.12, ואחריהם 30 ימים של שינוי הרגלים במסגרת משותפת. ההשתתפות ללא עלות.",
  // כך הקישור נראה כשמשתפים אותו (ווטסאפ, פייסבוק)
  openGraph: {
    title: "IN/OUT - אתגר לשינוי הרגלים",
    description: "חודש של שינוי הרגלים במסגרת משותפת. ההשתתפות ללא עלות.",
    url: "https://makom-linshom.com/in-out",
    locale: "he_IL",
    type: "website",
    images: [{ url: "https://makom-linshom.com/in-out/og-logo.png", width: 1200, height: 1200, alt: "IN/OUT - אתגר לשינוי הרגלים" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "IN/OUT - אתגר לשינוי הרגלים",
    description: "חודש של שינוי הרגלים במסגרת משותפת. ההשתתפות ללא עלות.",
    images: ["https://makom-linshom.com/in-out/og-logo.png"],
  },
};

const JOIN = "אני רוצה להצטרף";

// אייקונים קטנים לתיבות
const icons = {
  map: (
    <path d="M2 4l4-1.5 4 1.5 4-1.5v9.5L10 13.5 6 12 2 13.5z M6 2.5V12M10 4v9.5" fill="none" stroke="#41624c" strokeWidth="1.6" strokeLinejoin="round" />
  ),
  cal: (
    <>
      <rect x="2.5" y="3.5" width="11" height="10" rx="2" fill="none" stroke="#ba835e" strokeWidth="1.8" />
      <path d="M2.5 7h11M5.5 2v3M10.5 2v3" stroke="#ba835e" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  phone: (
    <>
      <rect x="4.2" y="1.8" width="7.6" height="12.4" rx="1.8" fill="none" stroke="#ba835e" strokeWidth="1.7" />
      <path d="M6.6 11.6h2.8" stroke="#ba835e" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  group: (
    <>
      <circle cx="5.5" cy="6" r="2.3" fill="none" stroke="#41624c" strokeWidth="1.7" />
      <circle cx="11" cy="6" r="2.3" fill="none" stroke="#41624c" strokeWidth="1.7" />
      <path d="M1.5 13.5c.6-2.3 2.1-3.5 4-3.5s3.4 1.2 4 3.5M8.5 11.2c.6-.8 1.5-1.2 2.5-1.2 1.9 0 3.4 1.2 4 3.5" fill="none" stroke="#41624c" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  check: <path d="M3 8.5l3.2 3L13 4.8" fill="none" stroke="#41624c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />,
};

function Box({
  icon,
  terra,
  title,
  small,
  children,
}: {
  icon: keyof typeof icons;
  terra?: boolean;
  title: string;
  small?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={s.box}>
      <div className={s.boxHead}>
        <span className={`${s.icon} ${terra ? s.iconTerra : ""}`} aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 16 16">
            {icons[icon]}
          </svg>
        </span>
        <h3 className={s.boxTitle}>
          {title}
          {small && <small>{small}</small>}
        </h3>
      </div>
      {children}
    </div>
  );
}

export default async function InOutPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  // הדף נבנה בכל ביקור, כדי שייסגר בדיוק בשעה שנקבעה
  await connection();
  // ?preview=closed מראה את המצב הסגור לפני הזמן, לבדיקה
  const closed = isSignupClosed() || (await searchParams).preview === "closed";

  return (
    <main className={s.page}>
      <section className={s.hero} id="top">
        <div className={s.wrap}>
          <span className={s.pill}>
            {closed ? "ההרשמה למחזור ינואר נסגרה" : "ההרשמה למחזור ינואר פתוחה"}
          </span>
          <div className={s.logo}>
            <InOutLogo size={150} />
          </div>
          <h1 className={s.title}>יש הרגל שאתם כבר יודעים שלא עושה לכם טוב?</h1>
          <p className={s.title2}>או הרגל שממש בא לכם להכניס לחיים שלכם?</p>
          <p className={s.subtitle}>IN/OUT · חודש של שינוי הרגלים</p>
          <a className={`${s.cta} ${s.heroCta}`} href="#signup">
            {closed ? "השארת פרטים לסבב הבא" : JOIN}
          </a>
          {!closed && (
            <div className={s.reassure}>
              <span>ללא עלות</span>
              <span>מתחילים ב-27.12</span>
            </div>
          )}
        </div>
      </section>

      <div className={s.wrap}>
        <section className={s.video} aria-label="עידן מספר איך נולד האתגר">
          <IdanVideo src="/in-out/idan-v2.mp4" poster="/in-out/idan-v1.jpg" />
        </section>

        <section className={s.about}>
          <p>
            נבחן את ההרגלים שאנחנו מקיימים ואת ההשפעה שלהם על מצב הרוח, האנרגיה ותחושת הרווחה שלנו,
            ונצא יחד לחודש של התנסות בשינוי הרגלים, במסגרת משותפת.
          </p>
        </section>

        <section className={s.boxes} aria-labelledby="what-awaits">
          <h2 id="what-awaits" className={s.boxesTitle}>
            מה מחכה לנו
          </h2>

          <Box icon="map" title="ימי הכנה ודיוק" small="לפני היציאה לדרך">
            <p className={s.boxText}>מה אני באמת רוצה להכניס לחיים שלי, ומה בדיוק אני רוצה להוציא?</p>
            <p className={s.boxText}>
              נבנה תוכנית ברורה, עם כלים שיעזרו לנו לעמוד במילה שלנו לעצמנו לאורך החודש.
            </p>
            <span className={s.need}>
              <strong>מה זה ידרוש ממני?</strong>
              עשר דקות בבוקר ועשר בערב
            </span>
          </Box>

          <Box icon="cal" terra title="30 ימים של שינוי הרגלים">
            <p className={s.boxText}>
              שיחזקו את תחושת המסוגלות, הערך העצמי ואת כוח העל של לעמוד במילה שלנו לעצמנו, לצד
              ההרגלים שנבחר להכניס ולהוציא מהחיים שלנו.
            </p>
          </Box>

          <Box icon="group" title="קבוצה ותכנים">
            <p className={s.boxText}>
              סרטונים, השראה וכלים פרקטיים שעולים לקבוצת הוואטסאפ של האתגר מדי יום.
            </p>
          </Box>

          <Box icon="phone" terra title="מסגרת תומכת">
            <p className={s.boxText}>צ&apos;ק-אין יומי באפליקציה אישית שמלווה לאורך כל הדרך.</p>
          </Box>

          <Box icon="check" title="יחד עם מישהו קרוב">
            <p className={s.boxText}>
              ממליצים להירשם עם חבר או חברה, בן או בת זוג, קרוב משפחה ולהיות שותפים לדרך.
            </p>
            {!closed && <InviteFriend className={s.inviteBtn} />}
          </Box>
        </section>
      </div>

      {!closed && (
        <section className={s.free}>
          <p>ההשתתפות ללא עלות</p>
        </section>
      )}

      <div className={s.wrap}>
        <section className={s.formCard} id="signup">
          {closed ? (
            <>
              <h2 className={s.formTitle}>ההרשמה למחזור ינואר נסגרה</h2>
              <p className={s.formText}>
                רוצים להצטרף לסבב הבא? השאירו פרטים, ונעדכן אתכם כשהוא ייפתח.
              </p>
            </>
          ) : (
            <>
              <h2 className={s.formTitle}>הרשמה למחזור ינואר</h2>
              <p className={s.formDate}>מתחילים ביום ראשון 27.12</p>
            </>
          )}
          <PrepWeekSignupForm nextRound={closed} />
        </section>

        <p className={s.disclaimer}>
          האתגר מציע כלים והתנסות בשינוי הרגלים יומיומיים, והוא לא מיועד לטיפול בהתמכרויות שדורשות
          ליווי רפואי או טיפולי. אם זה המצב אצלכם, חשוב לעשות את השינוי לצד גורם מקצועי מתאים.
        </p>

        <footer className={s.footer}>
          <Image
            src="/logo.png"
            alt="מקום לנשום - עידן פלג"
            width={110}
            height={110}
            className="object-contain"
          />
        </footer>
      </div>

      {!closed && <InOutStickyJoin heroId="top" formId="signup" label={JOIN} className={s.sticky} />}
      <MetaPixel />
    </main>
  );
}
