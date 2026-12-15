/**
 * CrazyGames SDK v3, used only by `npm run build:crazygames` (Vite mode "crazygames").
 * In every other build CRAZY is false and each call here does nothing.
 */
export const CRAZY = import.meta.env.MODE === 'crazygames';

interface CrazySdk {
  init(): Promise<void>;
  game: {
    gameplayStart(): void;
    gameplayStop(): void;
    loadingStart(): void;
    loadingStop(): void;
    settings: { muteAudio: boolean };
    addSettingsChangeListener(cb: (s: { muteAudio: boolean }) => void): void;
  };
  data: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
}

let sdk: CrazySdk | null = null;

/** Starts the SDK. Resolves even if it fails to load, so the game still plays. */
export async function initCrazy() {
  if (!CRAZY) return;
  const s = (window as any).CrazyGames?.SDK as CrazySdk | undefined;
  if (!s) return;
  try {
    await s.init();
    sdk = s;
    sdk.game.loadingStart();
  } catch (e) {
    console.warn('CrazyGames SDK init failed', e);
  }
}

/** Where progress is saved: the SDK's Data Module on CrazyGames, otherwise this browser. */
export function storage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  return sdk?.data ?? localStorage;
}

export const loadingDone = () => sdk?.game.loadingStop();

let playing = false;
/** Tell CrazyGames when the player is (or stops) actively playing, e.g. not in menus. */
export function setGameplay(on: boolean) {
  if (!sdk || on === playing) return;
  playing = on;
  if (on) sdk.game.gameplayStart();
  else sdk.game.gameplayStop();
}

/** Calls back now and whenever CrazyGames asks for audio to be muted or unmuted. */
export function onMute(cb: (muted: boolean) => void) {
  if (!sdk) return;
  cb(sdk.game.settings.muteAudio);
  sdk.game.addSettingsChangeListener((s) => cb(s.muteAudio));
}
