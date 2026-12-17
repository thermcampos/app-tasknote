export type ThemeChoice = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_CHOICES: ThemeChoice[] = ['system', 'light', 'dark'];
export const DEFAULT_THEME: ThemeChoice = 'system';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Narrows an unknown value (localStorage, server response) to a valid choice.
 *
 * @param {string | null | undefined} value The raw value.
 * @returns {ThemeChoice} The value itself when valid, otherwise the default.
 */
export function toThemeChoice(value: string | null | undefined): ThemeChoice {
  return THEME_CHOICES.find((choice) => choice === value) ?? DEFAULT_THEME;
}

/**
 * Whether the browser/OS currently prefers a dark color scheme.
 *
 * @returns {boolean} True when dark is preferred.
 */
export function prefersDark(): boolean {
  return window.matchMedia?.(DARK_QUERY).matches ?? false;
}

/**
 * Resolves a theme choice to the concrete theme to render.
 *
 * @param {ThemeChoice} choice The user's choice.
 * @returns {ResolvedTheme} 'light' or 'dark'.
 */
export function resolveTheme(choice: ThemeChoice): ResolvedTheme {
  if (choice === 'system') {
    return prefersDark() ? 'dark' : 'light';
  }
  return choice;
}

/**
 * Subscribes to browser color scheme changes.
 *
 * @param {() => void} listener Called whenever the preference changes.
 * @returns {() => void} Unsubscribe function.
 */
export function watchSystemTheme(listener: () => void): () => void {
  const query = window.matchMedia?.(DARK_QUERY);
  query?.addEventListener?.('change', listener);
  return () => query?.removeEventListener?.('change', listener);
}
