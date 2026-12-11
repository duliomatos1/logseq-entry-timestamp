import "@logseq/libs";
import type { SettingSchemaDesc } from "@logseq/libs/dist/LSPlugin";
import { buildPrefix, hasPrefix, insertPrefix, DEFAULTS, type Settings } from "./format";

const UUID_RE = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
const ISO_PAGE_RE = /^\d{4}[-_/]\d{2}[-_/]\d{2}$/;

const schema: SettingSchemaDesc[] = [
  {
    key: "journalFormat", type: "string", default: DEFAULTS.journalFormat,
    title: "Format on date pages (journals)",
    description:
      "Tokens: YYYY YY MMMM MMM MM M dddd ddd DD D HH H hh h mm m ss s A a. " +
      "Presets: {date} (follows 'Date style'), {dateShort}, {dateLong}. Wrap literal text in [brackets]. Default: HH:mm",
  },
  {
    key: "otherFormat", type: "string", default: DEFAULTS.otherFormat,
    title: "Format on other pages",
    description: "Same tokens as above. Default: DD/MM/YYYY HH:mm  (e.g. 12/10/2025 13:24). Try {date} HH:mm for a locale-aware date.",
  },
  {
    key: "separator", type: "string", default: DEFAULTS.separator,
    title: "Separator", description: "Text inserted between the timestamp and your entry. Default: one space.",
  },
  {
    key: "textStyle", type: "enum", default: DEFAULTS.textStyle, enumPicker: "select",
    enumChoices: ["none", "italic", "bold", "bold-italic"],
    title: "Timestamp emphasis", description: "Wrap the timestamp (not the separator) in italics and/or bold.",
  },
  {
    key: "dateStyle", type: "enum", default: DEFAULTS.dateStyle, enumPicker: "radio",
    enumChoices: ["short", "long"],
    title: "Date style for {date}", description: "short → 12/10/2025, long → October 12, 2025 (depends on locale).",
  },
  {
    key: "locale", type: "string", default: DEFAULTS.locale,
    title: "Locale (optional)", description: "BCP 47 tag such as pt-BR or en-US. Empty = system locale. Affects month/weekday names and {date}.",
  },
  {
    key: "modifierKey", type: "enum", default: DEFAULTS.modifierKey, enumPicker: "select",
    enumChoices: ["alt", "ctrl", "meta", "shift"],
    title: "Modifier key", description: "Held together with Enter to override the default. The plugin handles this combo itself (Logseq ignores Alt+Enter), splitting the block at the cursor. Avoid Shift (line break) and Ctrl/Cmd (toggle TODO) unless you want to replace those.",
  },
  {
    key: "modifierMode", type: "enum", default: DEFAULTS.modifierMode, enumPicker: "radio",
    enumChoices: ["skip", "only"],
    title: "Modifier behavior", description: "skip → Enter always stamps; Modifier+Enter does not. only → plain Enter does not stamp; Modifier+Enter does.",
  },
];

const getSettings = (): Settings => ({ ...DEFAULTS, ...(logseq.settings as Partial<Settings>) });

const idOf = (el: Element | null): string | null =>
  el?.tagName === "TEXTAREA" ? el.id.match(UUID_RE)?.[1] ?? null : null;

async function isDatePage(blockUuid: string): Promise<boolean> {
  try {
    const block = await logseq.Editor.getBlock(blockUuid);
    const page = block && (await logseq.Editor.getPage(block.page.id));
    if (!page) return false;
    return page["journal?"] === true || ISO_PAGE_RE.test(page.originalName ?? page.name);
  } catch {
    return false;
  }
}

async function splitBlock(uuid: string, ta: HTMLTextAreaElement, stamp: boolean) {
  const pos = ta.selectionStart ?? ta.value.length;
  const head = ta.value.slice(0, pos);
  const tail = ta.value.slice(pos);
  const when = new Date();
  // Insert first: this commits the editor, so our update of the old block isn't overwritten.
  const created = await logseq.Editor.insertBlock(uuid, tail, { sibling: true, before: false });
  if (created) await logseq.Editor.editBlock(created.uuid, { pos: 0 });
  if (!stamp || !head.trim()) {
    if (tail) await logseq.Editor.updateBlock(uuid, head);
    return;
  }
  const settings = getSettings();
  const datePage = await isDatePage(uuid);
  const text = hasPrefix(head, datePage, settings) ? head : insertPrefix(head, buildPrefix(when, datePage, settings));
  await new Promise((r) => setTimeout(r, 100));
  await logseq.Editor.updateBlock(uuid, text);
}

function main() {
  logseq.useSettingsSchema(schema);
  const doc = window.parent.document;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.isComposing) return;
    const { modifierKey, modifierMode } = getSettings();
    const held = { alt: e.altKey, ctrl: e.ctrlKey, meta: e.metaKey, shift: e.shiftKey };
    const others = Object.entries(held).some(([k, v]) => v && k !== modifierKey);
    if (others) return;
    const modHeld = held[modifierKey];
    const before = idOf(doc.activeElement);
    if (!before) return;
    if (modHeld) {
      // Logseq ignores modifier+Enter, so we perform the "new block" ourselves.
      const ta = doc.activeElement as HTMLTextAreaElement;
      if (!ta.value.trim()) return; // empty block: leave Logseq's own Enter behavior (outdent etc.)
      e.preventDefault();
      e.stopImmediatePropagation();
      void splitBlock(before, ta, modifierMode === "only");
      return;
    }
    if (modifierMode === "only") return;
    const pressedAt = new Date();
    // Let Logseq finish the Enter, then stamp the block that was just typed.
    setTimeout(async () => {
      const after = idOf(doc.activeElement);
      // Focus moved to another block => Enter created/moved to a new block (not an autocomplete pick).
      if (!after || after === before) return;
      const block = await logseq.Editor.getBlock(before);
      const content = block?.content ?? "";
      if (!content.trim()) return;
      const settings = getSettings();
      const datePage = await isDatePage(before);
      if (hasPrefix(content, datePage, settings)) return;
      const prefix = buildPrefix(pressedAt, datePage, settings);
      await logseq.Editor.updateBlock(before, insertPrefix(content, prefix));
    }, 150);
  };

  doc.addEventListener("keydown", onKeyDown, true);
  logseq.beforeunload(async () => doc.removeEventListener("keydown", onKeyDown, true));
}

logseq.ready(main).catch(console.error);
