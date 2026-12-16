// Trimmed copies of the markup youtube.com serves (captured in LibreWolf,
// November 2026), plus a tiny stand-in for YouTube's menu behaviour.
// Keep the captured paths independent of the extension's matcher.
export const ICON = {
  queue:
    "M2 2.864v6.277a.5.5 0 00.748.434L9 6.002 2.748 2.43A.5.5 0 002 2.864ZM21 5h-9a1 1 0 100 2h9a1 1 0 100-2Zm0 6H9a1 1 0 000 2h12a1 1 0 000-2Zm0 6H9a1 1 0 000 2h12a1 1 0 000-2Z",
  watchLater:
    "M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm0 2a9 9 0 110 18.001A9 9 0 0112 3Zm0 3a1 1 0 00-1 1v5.565l.485.292 3.33 2a1 1 0 001.03-1.714L13 11.435V7a1 1 0 00-1-1Z",
  share:
    "M10 3.158V7.51c-5.428.223-8.27 3.75-8.875 11.199-.04.487-.07.975-.09 1.464l-.014.395c-.014.473.578.684.88.32.302-.368.61-.73.925-1.086l.244-.273c1.79-1.967 3-2.677 4.93-2.917a18.011 18.011 0 012-.112v4.346a1 1 0 001.646.763l9.805-8.297 1.55-1.31-1.55-1.31-9.805-8.297A1 1 0 0010 3.158Zm2 6.27v.002-4.116l7.904 6.688L12 18.689v-4.212l-2.023.024c-1.935.022-3.587.17-5.197 1.024a9 9 0 00-1.348.893c.355-1.947.916-3.39 1.63-4.425 1.062-1.541 2.607-2.385 5.02-2.485L12 9.428Z",
  notInterested:
    "M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm0 2a9 9 0 018.246 12.605L4.755 6.661A8.99 8.99 0 0112 3ZM3.754 8.393l15.491 8.944A9 9 0 013.754 8.393Z",
  dontRecommend:
    "M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm0 2a9 9 0 110 18.001A9 9 0 0112 3Zm4 8H8a1 1 0 000 2h8a1 1 0 000-2Z",
  report:
    "m4 2.999-.146.073A1.55 1.55 0 003 4.454v16.545a1 1 0 102 0v-6.491a7.26 7.26 0 016.248.115l.752.376a8.94 8.94 0 008 0l.145-.073c.524-.262.855-.797.855-1.382V4.458a1.21 1.21 0 00-1.752-1.083 7.26 7.26 0 01-6.496 0L12 2.999a8.94 8.94 0 00-8 0Zm7.105 1.79v-.002l.752.376A9.26 9.26 0 0019 5.641v7.62a6.95 6.95 0 01-6.105-.052l-.752-.376A9.261 9.261 0 005 12.355v-7.62a6.94 6.94 0 016.105.054Z",
};

export type SheetEntry = { label: string; icon?: string; id: string };

/** An icon none of the matchers know. */
export const UNKNOWN_ICON = "M0 0h24v24H0Z";

/** The menu YouTube shows for a home-feed video, in Italian. */
export const ITALIAN_SHEET: SheetEntry[] = [
  { id: "queue", label: "Aggiungi alla coda", icon: ICON.queue },
  { id: "watch-later", label: "Salva in Guarda più tardi", icon: ICON.watchLater },
  { id: "share", label: "Condividi", icon: ICON.share },
  { id: "not-interested", label: "Non mi interessa", icon: ICON.notInterested },
  { id: "dont-recommend", label: "Non consigliare il canale", icon: ICON.dontRecommend },
  { id: "report", label: "Segnala", icon: ICON.report },
];

function sheetItem({ id, label, icon }: SheetEntry): string {
  const svg = icon ? `<div><svg viewBox="0 0 24 24"><path d="${icon}"></path></svg></div>` : "";
  return `<yt-list-item-view-model class="ytListItemViewModelHost" role="presentation" data-entry="${id}">
    <div class="ytListItemViewModelLayoutWrapper"><div class="ytListItemViewModelMainContainer">
      <div aria-hidden="true" class="ytListItemViewModelImageContainer"><span class="ytIconWrapperHost"><span class="yt-icon-shape">${svg}</span></span></div>
      <button class="ytButtonOrAnchorHost ytListItemViewModelButtonOrAnchor" role="menuitem">
        <div><div class="ytListItemViewModelTitleWrapper"><span class="ytAttributedStringHost ytListItemViewModelTitle" role="text">${label}</span></div></div>
      </button>
    </div></div>
  </yt-list-item-view-model>`;
}

export function sheetHtml(entries: SheetEntry[]): string {
  return `<ytd-popup-container><tp-yt-iron-dropdown aria-hidden="true" style="display: none">
    <yt-sheet-view-model class="ytSheetViewModelHost"><yt-contextual-sheet-layout class="ytContextualSheetLayoutHost">
      <yt-list-view-model class="ytListViewModelHost" role="menu">${entries.map(sheetItem).join("")}</yt-list-view-model>
    </yt-contextual-sheet-layout></yt-sheet-view-model>
  </tp-yt-iron-dropdown></ytd-popup-container>`;
}

export function lockupHtml(videoId: string): string {
  return `<ytd-rich-item-renderer><yt-lockup-view-model class="lockup ytLockupViewModelWrapper" data-video="${videoId}">
    <div class="ytLockupViewModelHost">
      <a href="/watch?v=${videoId}" class="ytLockupViewModelContentImage" aria-hidden="true">
        <yt-thumbnail-view-model class="ytThumbnailViewModelHost">
          <div class="ytThumbnailViewModelImage"><img alt="" data-role="thumb"></div>
          <button-view-model><button aria-label="Watch later" data-role="hover-button">W</button></button-view-model>
        </yt-thumbnail-view-model>
      </a>
      <div class="ytLockupViewModelMetadata"><yt-lockup-metadata-view-model class="ytLockupMetadataViewModelHost">
        <h3><a href="/watch?v=${videoId}" class="ytLockupMetadataViewModelTitle" data-role="title">Video ${videoId}</a></h3>
        <div class="ytLockupMetadataViewModelMenuButton"><button-view-model class="ytSpecButtonViewModelHost">
          <button aria-label="More actions" data-role="menu-button">⋮</button>
        </button-view-model></div>
      </yt-lockup-metadata-view-model></div>
    </div>
  </yt-lockup-view-model></ytd-rich-item-renderer>`;
}

export type FakeYouTube = {
  /** Entries clicked in the menu, as `<videoId>:<entry id>`. */
  clicks: string[];
  dropdown: HTMLElement;
};

/**
 * Mounts cards plus one shared menu and wires them like YouTube does: ⋮ opens
 * the menu for that card, picking an entry closes it.
 */
export function mountYouTube(
  document: Document,
  {
    videos = ["vid00000001", "vid00000002"],
    sheet = ITALIAN_SHEET,
    opensMenu = true,
  }: { videos?: string[]; sheet?: SheetEntry[]; opensMenu?: boolean } = {},
): FakeYouTube {
  document.body.innerHTML = `<div id="contents">${videos.map(lockupHtml).join("")}</div>${sheetHtml(sheet)}`;
  const dropdown = document.querySelector<HTMLElement>("tp-yt-iron-dropdown") as HTMLElement;
  const fake: FakeYouTube = { clicks: [], dropdown };
  let openFor: string | null = null;

  for (const button of document.querySelectorAll('[data-role="menu-button"]')) {
    button.addEventListener("click", () => {
      if (!opensMenu) {
        return;
      }
      openFor = button.closest("[data-video]")?.getAttribute("data-video") ?? null;
      dropdown.style.display = "";
      dropdown.removeAttribute("aria-hidden");
    });
  }
  for (const target of document.querySelectorAll('yt-list-item-view-model [role="menuitem"]')) {
    target.addEventListener("click", () => {
      const entry = target.closest("[data-entry]")?.getAttribute("data-entry");
      fake.clicks.push(`${openFor}:${entry}`);
      dropdown.style.display = "none";
      dropdown.setAttribute("aria-hidden", "true");
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      dropdown.style.display = "none";
      dropdown.setAttribute("aria-hidden", "true");
    }
  });
  return fake;
}

export function rightClick(
  target: Element,
  init: MouseEventInit = {},
): { event: MouseEvent; dispatched: boolean } {
  const event = new MouseEvent("contextmenu", {
    bubbles: true,
    cancelable: true,
    button: 2,
    ...init,
  });
  const dispatched = target.dispatchEvent(event);
  return { event, dispatched };
}

export function get(document: Document, selector: string, index = 0): Element {
  const element = document.querySelectorAll(selector)[index];
  if (element === undefined) {
    throw new Error(`fixture is missing ${selector}`);
  }
  return element;
}
