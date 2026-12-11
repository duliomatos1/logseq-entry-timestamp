export type TextStyle = "none" | "italic" | "bold" | "bold-italic";
export type DateStyle = "short" | "long";

export interface Settings {
  journalFormat: string;
  otherFormat: string;
  separator: string;
  textStyle: TextStyle;
  dateStyle: DateStyle;
  locale: string;
}

export const DEFAULTS: Settings = {
  journalFormat: "HH:mm",
  otherFormat: "DD/MM/YYYY HH:mm",
  separator: " ",
  textStyle: "none",
  dateStyle: "short",
  locale: "",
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
