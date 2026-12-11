import React from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useAccessibility, useSpeechInput } from '../../context/AccessibilityContext';

const VoiceInputButton = ({ onTranscript, label, className = '', speechLanguage }) => {
  const { t } = useAccessibility();
  const { listening, speechError, start, stop } = useSpeechInput();

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <button
        type="button"
        onClick={() => (listening ? stop() : start(onTranscript, speechLanguage))}
        aria-label={listening ? t('stopListening') : `${t('speak')}: ${label}`}
        aria-pressed={listening}
        className={`min-h-12 min-w-12 inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-colors ${
          listening
            ? 'border-red-300 bg-red-50 text-red-700 animate-pulse'
            : 'border-fresh-300 bg-fresh-50 text-forest-800 hover:bg-fresh-100'
        }`}
      >
        {listening ? <MicOff className="w-5 h-5" aria-hidden="true" /> : <Mic className="w-5 h-5" aria-hidden="true" />}
        <span>{listening ? t('stopListening') : t('speak')}</span>
      </button>
      {speechError && (
        <span role="status" aria-live="polite" className="mt-1 max-w-48 text-center text-xs leading-snug text-red-700">
          {speechError}
        </span>
      )}
      {listening && (
        <span role="status" aria-live="polite" className="mt-1 text-xs font-semibold text-forest-800">
          {t('listening')}
        </span>
      )}
    </div>
  );
};

export default VoiceInputButton;
