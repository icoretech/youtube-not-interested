import { isActionable, isShown, normalizeText } from "./dom.js";
import { MENU_ITEM_SELECTOR, MENU_POPUP_SELECTOR } from "./selectors.js";

// Icons are the same in every UI language, so they are the primary match.
// Paths are compared whole (after collapsing whitespace): "Watch later",
// "Not interested" and "Don't recommend channel" share the same circle
// outline, so a prefix would not tell them apart.

/** "Not interested": a circle with a slash. */
export const NOT_INTERESTED_ICON_PATHS = [
  // Sheet menu (yt-list-item-view-model), seen on youtube.com in November 2026.
  "M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm0 2a9 9 0 018.246 12.605L4.755 6.661A8.99 8.99 0 0112 3ZM3.754 8.393l15.491 8.944A9 9 0 013.754 8.393Z",
];

/** Icon names in the legacy Polymer popup's renderer data. */
const NOT_INTERESTED_ICON_TYPES = new Set(["NOT_INTERESTED", "NOT_INTERESTED_OUTLINE"]);

/** Exact menu labels, for when an icon has not loaded yet or YouTube redraws it. */
export const NOT_INTERESTED_LABELS = new Set(
  [
    "Not interested",
    "Non mi interessa",
    "Kein Interesse",
    "Pas intéressé",
    "Pas intéressé(e)",
    "No me interesa",
    "Não tenho interesse",
    "Não estou interessado",
    "Niet geïnteresseerd",
    "Nie interesuje mnie to",
    "Не интересует",
    "İlgilenmiyorum",
    "Inte intresserad",
    "Ikke interesseret",
    "Ikke interessert",
    "Ei kiinnosta",
    "Nezajímá mě to",
    "Nem érdekel",
    "Nu mă interesează",
    "Δεν με ενδιαφέρει",
    "Не цікавить",
    "興味なし",
    "관심 없음",
    "不感兴趣",
    "不感興趣",
  ].map((label) => label.toLocaleLowerCase()),
);

export type MatchKind = "icon" | "renderer-data" | "label";

export type NotInterestedMatch = {
  item: Element;
  target: HTMLElement;
  matchedBy: MatchKind;
};

/** Every menu popup that is on screen, outermost element only. */
export function findShownMenuPopups(document: Document): Element[] {
  const shown = Array.from(document.querySelectorAll(MENU_POPUP_SELECTOR)).filter(
    (popup) => isShown(popup) && popup.querySelector(MENU_ITEM_SELECTOR) !== null,
  );
  return shown.filter((popup) => !shown.some((other) => other !== popup && other.contains(popup)));
}

export function findMenuItems(popup: Element): Element[] {
  return Array.from(popup.querySelectorAll(MENU_ITEM_SELECTOR));
}

/**
 * The "Not interested" entry, matched without relying on the UI language:
 * by icon, then legacy renderer data, then exact localized label.
 */
export function findNotInterestedItem(popup: Element): NotInterestedMatch | null {
  const items = findMenuItems(popup);
  const matchers: [MatchKind, (item: Element) => boolean][] = [
    ["icon", (item) => hasIcon(item, NOT_INTERESTED_ICON_PATHS)],
    ["renderer-data", hasNotInterestedRendererData],
    ["label", (item) => NOT_INTERESTED_LABELS.has(itemLabel(item).toLocaleLowerCase())],
  ];
  for (const [matchedBy, matches] of matchers) {
    for (const item of items) {
      if (!matches(item)) continue;
      const match = toMatch(item, matchedBy);
      if (match) return match;
    }
  }
  return null;
}

export function iconPaths(item: Element): string[] {
  return Array.from(item.querySelectorAll("svg path"))
    .map((path) => normalizeText(path.getAttribute("d")))
    .filter((d) => d.length > 0);
}

export function itemLabel(item: Element): string {
  const title = item.querySelector(".ytListItemViewModelTitle, yt-formatted-string.title");
  return normalizeText((title ?? item).textContent);
}

function hasIcon(item: Element, known: readonly string[]): boolean {
  return iconPaths(item).some((d) => known.includes(d));
}

/**
 * Legacy renderers keep their data on the element as page-script properties.
 * Firefox content scripts only see those through `wrappedJSObject`.
 */
function hasNotInterestedRendererData(item: Element): boolean {
  const page = (item as Element & { wrappedJSObject?: object }).wrappedJSObject ?? item;
  try {
    const data: unknown = Reflect.get(page, "data");
    const icon: unknown =
      typeof data === "object" && data !== null ? Reflect.get(data, "icon") : null;
    const iconType: unknown =
      typeof icon === "object" && icon !== null ? Reflect.get(icon, "iconType") : null;
    return typeof iconType === "string" && NOT_INTERESTED_ICON_TYPES.has(iconType);
  } catch {
    return false; // Cross-compartment access can throw; the other matchers still apply.
  }
}

function toMatch(item: Element, matchedBy: MatchKind): NotInterestedMatch | null {
  const view = item.ownerDocument.defaultView;
  if (view === null) {
    return null;
  }
  // Sheet items put the handler on an inner <button role="menuitem">;
  // legacy items on <tp-yt-paper-item>.
  const inner = item.querySelector('[role="menuitem"], tp-yt-paper-item, button, a[href]');
  // The icon may already be visible while YouTube is still building the button.
  const target = inner ?? (item.matches('[role="menuitem"]') ? item : null);
  if (!(target instanceof view.HTMLElement) || !isActionable(target)) return null;
  return { item, target, matchedBy };
}
