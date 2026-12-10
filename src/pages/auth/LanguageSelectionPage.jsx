import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Languages, Sprout, Volume2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES, useAccessibility } from '../../context/AccessibilityContext';

const LanguageSelectionPage = () => {
  const { language, setLanguage, speak, t } = useAccessibility();
  const navigate = useNavigate();

  const continueToRegistration = () => {
    try {
      window.localStorage.setItem('fc_language_selected', 'true');
    } catch {
      // The selection remains active in memory for this visit.
    }
    navigate('/register', { replace: true });
  };

  return (
    <main className="min-h-screen bg-cream-100 px-4 py-8 flex items-center justify-center">
      <section className="w-full max-w-xl rounded-3xl border border-forest-100 bg-white p-6 shadow-card sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-white">
            <Sprout className="h-7 w-7 text-fresh-400" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-black text-forest-900">FarmConnect AI</h1>
            <p className="text-sm text-stone-600">Choose a language to begin</p>
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-forest-900">{t('languageSelectionTitle')}</h2>
        <p className="mt-2 text-base text-stone-600">{t('languageSelectionHelp')}</p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SUPPORTED_LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => { void setLanguage(item.code); }}
              aria-pressed={language === item.code}
              className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-fresh-600 ${
                language === item.code
                  ? 'border-forest-700 bg-forest-50 text-forest-900'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-fresh-500'
              }`}
            >
              <Languages className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
              {language === item.code && <span className="sr-only">Selected</span>}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => speak(t('languageSelectionHelp'))}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-forest-200 px-4 text-sm font-bold text-forest-800 hover:bg-forest-50"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            {t('listen')}
          </button>
          <button
            type="button"
            onClick={continueToRegistration}
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-forest-700 px-5 text-base font-extrabold text-white hover:bg-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:ring-offset-2"
          >
            {t('languageContinue')}
          </button>
        </div>
      </section>
    </main>
  );
};

export default LanguageSelectionPage;
