import breakpoints from '../tokens/breakpoints';
import CSS_VARIABLE_PREFIX from '../tokens/css-variable-prefix';
import effectValues from '../tokens/effect-values';
import effects from '../tokens/effects';
import fontWeights from '../tokens/font-weights';
import fonts from '../tokens/fonts';
import hues from '../tokens/hues';
import layers from '../tokens/layers';
import motion from '../tokens/motion';
import radii from '../tokens/radii';
import scales from '../tokens/scales';
import spacing from '../tokens/spacing';
import SURFACE_ATTRIBUTE from '../tokens/surface-attribute';
import surfaces from '../tokens/surfaces';
import THEME_ATTRIBUTE from '../tokens/theme-attribute';
import THEME_STORAGE_KEY from '../tokens/theme-storage-key';
import themes from '../tokens/themes';
import typography from '../tokens/typography';

/**
 * Renders `tokens.json`: the same data as the TypeScript entry, for processes that cannot
 * import it (an Electron main process reading the window background, design tooling).
 */
const renderTokensJson = (): string =>
  `${JSON.stringify(
    {
      prefix: CSS_VARIABLE_PREFIX,
      themeAttribute: THEME_ATTRIBUTE,
      themeStorageKey: THEME_STORAGE_KEY,
      surfaceAttribute: SURFACE_ATTRIBUTE,
      hues,
      scales,
      themes,
      surfaces,
      effects,
      effectValues,
      fonts,
      fontWeights,
      typography,
      spacing,
      radii,
      motion,
      layers,
      breakpoints,
    },
    null,
    2,
  )}\n`;

export default renderTokensJson;
