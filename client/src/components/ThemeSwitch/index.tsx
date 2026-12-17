import React, { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { CircleHalf, MoonStarsFill, SunFill } from 'react-bootstrap-icons';
import ThemeContext from '../../context/ThemeContext';
import { THEME_CHOICES, ThemeChoice } from '../../utils/ThemeUtils';
import './style.scss';

const ICONS: Record<ThemeChoice, React.ReactNode> = {
  system: <CircleHalf />,
  light: <SunFill />,
  dark: <MoonStarsFill />
};

interface Props {
  compact?: boolean;
}

/**
 * Subtle icon-only theme switcher (system / light / dark).
 * In compact mode (collapsed sidebar) a single button cycles through the choices.
 *
 * @returns {React.ReactNode} The rendered switcher.
 */
function ThemeSwitch({ compact = false }: Props): React.ReactNode {
  const { theme, changeTheme } = useContext(ThemeContext);
  const { t } = useTranslation();

  if (compact) {
    const next = THEME_CHOICES[(THEME_CHOICES.indexOf(theme) + 1) % THEME_CHOICES.length];
    return (
      <div className="theme-switch theme-switch-compact">
        <button
          type="button"
          className="theme-switch-option"
          title={`${t('theme_label')}: ${t(`theme_${theme}`)}`}
          aria-label={`${t('theme_label')}: ${t(`theme_${theme}`)}`}
          onClick={() => changeTheme(next)}
        >
          {ICONS[theme]}
        </button>
      </div>
    );
  }

  return (
    <div className="theme-switch" role="group" aria-label={t('theme_label')}>
      {THEME_CHOICES.map((choice) => (
        <button
          key={choice}
          type="button"
          className={`theme-switch-option ${choice === theme ? 'active' : ''}`}
          title={t(`theme_${choice}`)}
          aria-label={t(`theme_${choice}`)}
          aria-pressed={choice === theme}
          onClick={() => changeTheme(choice)}
        >
          {ICONS[choice]}
        </button>
      ))}
    </div>
  );
}

export default ThemeSwitch;
