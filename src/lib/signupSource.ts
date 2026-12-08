// מאיפה הגיע הנרשם: הפרמטר from בקישור של המודעה (למשל ?from=a לקבוצת מודעות א')

const NAMES: Record<string, string> = { a: "א", b: "ב" };

// משאיר רק אותיות לטיניות, ספרות, מקף וקו תחתון, כדי שאי אפשר יהיה להכניס דרך הקישור טקסט חופשי לגיליון ולמייל
export function cleanSource(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30);
}

// a → א, b → ב, כל ערך אחר כמו שהוא
export function sourceLabel(source: string): string {
  return NAMES[source] ?? source;
}
