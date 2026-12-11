import React from 'react';
import { Languages } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../constants/languages';
import { useAccessibility } from '../../context/AccessibilityContext';

const LanguageSelector = ({ className = '' }) => {
  const { language, setLanguage, languageSaveError, t } = useAccessibility();

  return (
    <label className={`inline-flex items-center gap-2 ${className}`}>
      <Languages className="w-5 h-5 text-forest-700 shrink-0" aria-hidden="true" />
      <span className="sr-only">{t('chooseLanguage')}</span>
      <select
        value={language}
        onChange={(event) => { void setLanguage(event.target.value); }}
        aria-label={t('chooseLanguage')}
        className="min-h-12 rounded-xl border border-forest-200 bg-white px-3 text-sm font-bold text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh-500"
      >
        {SUPPORTED_LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>{item.label}</option>
        ))}
      </select>
      {languageSaveError && (
        <span role="alert" className="sr-only">{t('languageSaveFailed')}</span>
      )}
    </label>
  );
};

export default LanguageSelector;
