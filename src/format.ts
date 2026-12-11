export type TextStyle = "none" | "italic" | "bold" | "bold-italic";
export type DateStyle = "short" | "long";

export interface Settings {
  journalFormat: string;
  otherFormat: string;
  separator: string;
  textStyle: TextStyle;
  dateStyle: DateStyle;
  locale: string;
  modifierKey: "alt" | "ctrl" | "meta" | "shift";
  modifierMode: "skip" | "only";
}

export const DEFAULTS: Settings = {
  journalFormat: "HH:mm",
  otherFormat: "DD/MM/YYYY HH:mm",
  separator: " ",
  textStyle: "none",
  dateStyle: "short",
  locale: "",
  modifierKey: "alt",
  modifierMode: "skip",
};

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

const TOKEN =
  /\[([^\]]*)\]|\{dateLong\}|\{dateShort\}|\{date\}|YYYY|YY|MMMM|MMM|MM|M|dddd|ddd|DD|D|HH|H|hh|h|mm|m|ss|s|A|a/g;

/** Format `d` using a template. Wrap literal text in [brackets]. */
export function formatDate(d: Date, template: string, s: Settings = DEFAULTS): string {
  const loc = s.locale.trim() || undefined;
  const intl = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(loc, o).format(d);
  const h12 = d.getHours() % 12 || 12;
  const short = () => intl({ year: "numeric", month: "2-digit", day: "2-digit" });
  const long = () => intl({ dateStyle: "long" });
  return template.replace(TOKEN, (m, lit?: string) => {
    if (lit !== undefined) return lit;
    switch (m) {
      case "{date}": return s.dateStyle === "long" ? long() : short();
      case "{dateShort}": return short();
      case "{dateLong}": return long();
      case "YYYY": return String(d.getFullYear());
      case "YY": return pad(d.getFullYear() % 100);
      case "MMMM": return intl({ month: "long" });
      case "MMM": return intl({ month: "short" });
      case "MM": return pad(d.getMonth() + 1);
      case "M": return String(d.getMonth() + 1);
      case "dddd": return intl({ weekday: "long" });
      case "ddd": return intl({ weekday: "short" });
      case "DD": return pad(d.getDate());
      case "D": return String(d.getDate());
      case "HH": return pad(d.getHours());
      case "H": return String(d.getHours());
      case "hh": return pad(h12);
      case "h": return String(h12);
      case "mm": return pad(d.getMinutes());
      case "m": return String(d.getMinutes());
      case "ss": return pad(d.getSeconds());
      case "s": return String(d.getSeconds());
      case "A": return d.getHours() < 12 ? "AM" : "PM";
      case "a": return d.getHours() < 12 ? "am" : "pm";
      default: return m;
    }
  });
}

const WRAP: Record<TextStyle, string> = { none: "", italic: "*", bold: "**", "bold-italic": "***" };

/** Full text to insert at the start of a new block, including the separator. */
export function buildPrefix(d: Date, isDatePage: boolean, s: Settings): string {
  const template = (isDatePage ? s.journalFormat : s.otherFormat) || (isDatePage ? DEFAULTS.journalFormat : DEFAULTS.otherFormat);
  const w = WRAP[s.textStyle] ?? "";
  return `${w}${formatDate(d, template, s)}${w}${s.separator}`;
}

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TOKEN_RE: Record<string, string> = {
  YYYY: "\\d{4}", YY: "\\d{2}", MM: "\\d{2}", DD: "\\d{2}", HH: "\\d{2}", hh: "\\d{2}", mm: "\\d{2}", ss: "\\d{2}",
  M: "\\d{1,2}", D: "\\d{1,2}", H: "\\d{1,2}", h: "\\d{1,2}", m: "\\d{1,2}", s: "\\d{1,2}",
  A: "(?:AM|PM)", a: "(?:am|pm)", MMMM: "[\\p{L}.]+", MMM: "[\\p{L}.]+", dddd: "[\\p{L}.]+", ddd: "[\\p{L}.]+",
  "{date}": "[^\\n]{4,40}?", "{dateShort}": "[^\\n]{4,20}?", "{dateLong}": "[^\\n]{4,40}?",
};

/** True if `text` already starts with a timestamp generated from the matching template. */
export function hasPrefix(text: string, isDatePage: boolean, s: Settings): boolean {
  const template = (isDatePage ? s.journalFormat : s.otherFormat) || (isDatePage ? DEFAULTS.journalFormat : DEFAULTS.otherFormat);
  let out = "";
  let last = 0;
  for (const m of template.matchAll(TOKEN)) {
    out += esc(template.slice(last, m.index));
    out += m[1] !== undefined ? esc(m[1]) : TOKEN_RE[m[0]] ?? esc(m[0]);
    last = m.index! + m[0].length;
  }
  out += esc(template.slice(last));
  const w = esc(WRAP[s.textStyle] ?? "");
  return new RegExp(`^${w}${out}${w}${esc(s.separator)}`, "u").test(text);
}

/** Insert `prefix` at the start of block content, after any task marker / heading hashes. */
export function insertPrefix(content: string, prefix: string): string {
  const m = content.match(/^(?:#{1,6} )?(?:(?:TODO|DOING|DONE|LATER|NOW|WAITING|CANCELED|CANCELLED|IN-PROGRESS|WAIT|STARTED) )?/);
  const head = m ? m[0] : "";
  return head + prefix + content.slice(head.length);
}
