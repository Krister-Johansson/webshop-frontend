import { createColorScheme, createLocalStorage } from '@ui-sdk/core';

/**
 * The color scheme: "system", "light" or "dark", kept in localStorage. `Preferences` in each app's
 * root puts it on <html data-color-scheme>, which styles.css styles by.
 */
export const colorScheme = createColorScheme({
  storage: createLocalStorage('webshop-color-scheme'),
  global: true,
});
