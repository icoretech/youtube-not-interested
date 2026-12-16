import type { ThumbnailHit } from "./card.js";
import { activate, pressEscape, waitFor } from "./dom.js";
import { findNotInterestedItem, findShownMenuPopups, type MatchKind } from "./menu.js";

export type FailureReason =
  "menu-did-not-open" | "no-not-interested-item" | "menu-did-not-close" | "menu-changed";

export type NotInterestedResult =
  | { ok: true; matchedBy: MatchKind; popup: Element }
  | { ok: false; reason: FailureReason; popup?: Element };

export type NotInterestedOptions = {
  /** How long YouTube gets to open the ⋮ menu. */
  openTimeoutMs?: number;
  /** How long lazily loaded menu icons and labels get to appear. */
  iconTimeoutMs?: number;
  /** How long YouTube gets to close the menu after "Not interested". */
  closeTimeoutMs?: number;
};

const changed = { ok: false, reason: "menu-changed" } as const;

/** Opens only this thumbnail's menu and requires a positive match before clicking. */
export async function markNotInterested(
  document: Document,
  { card, thumbnail, menuButton }: ThumbnailHit,
  {
    openTimeoutMs = 2_000,
    iconTimeoutMs = 1_000,
    closeTimeoutMs = 1_500,
  }: NotInterestedOptions = {},
): Promise<NotInterestedResult> {
  const link = thumbnail.closest("a[href]") ?? thumbnail.querySelector("a[href]");
  const href = link?.getAttribute("href");
  // YouTube can reuse both the card and the same popup for a different video.
  // Stop on navigation or competing input, even when the elements stay connected.
  const controller = new AbortController();
  const { signal } = controller;
  let driving: Element | null = null;
  const interrupt = (event: Event) => {
    if (event.target !== driving || event.isTrusted) controller.abort();
  };
  const stillCurrent = () =>
    !signal.aborted &&
    card.isConnected &&
    card.contains(menuButton) &&
    card.contains(thumbnail) &&
    (!link || (card.contains(link) && link.getAttribute("href") === href));
  const click = (element: Element) => {
    driving = element;
    activate(element);
    driving = null;
  };

  const hadMenu = findShownMenuPopups(document).length > 0;
  if (hadMenu) pressEscape(document);
  for (const event of ["pointerdown", "click", "keydown", "yt-navigate-start"]) {
    document.addEventListener(event, interrupt, { capture: true, signal });
  }
  try {
    if (hadMenu) {
      const closed = await waitFor(
        () => (signal.aborted || findShownMenuPopups(document).length === 0 ? true : null),
        { timeoutMs: 500 },
      );
      if (!closed) return changed;
    }
    if (!stillCurrent()) return changed;
    click(menuButton);
    const popup = await waitFor(
      () => {
        if (!stillCurrent()) return false;
        const shown = findShownMenuPopups(document);
        return shown.length > 1 ? false : shown[0];
      },
      { timeoutMs: openTimeoutMs },
    );
    if (popup === false) return changed;
    if (popup === null) return { ok: false, reason: "menu-did-not-open" };

    const sameMenu = () => {
      if (!stillCurrent()) return false;
      const shown = findShownMenuPopups(document);
      return shown.length === 1 && shown[0] === popup;
    };
    const match = await waitFor(() => (sameMenu() ? findNotInterestedItem(popup) : false), {
      timeoutMs: iconTimeoutMs,
    });
    if (match === false || !sameMenu()) return changed;
    if (match === null) {
      pressEscape(document);
      return { ok: false, reason: "no-not-interested-item", popup };
    }
    if (findNotInterestedItem(popup)?.target !== match.target) return changed;
    click(match.target);
    const closed = await waitFor(
      () => (signal.aborted || !findShownMenuPopups(document).includes(popup) ? true : null),
      { timeoutMs: closeTimeoutMs },
    );
    if (!closed || signal.aborted) {
      if (sameMenu()) pressEscape(document);
      return { ok: false, reason: "menu-did-not-close", popup };
    }
    return { ok: true, matchedBy: match.matchedBy, popup };
  } finally {
    controller.abort();
  }
}
