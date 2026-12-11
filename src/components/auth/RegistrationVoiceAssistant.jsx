import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X
} from 'lucide-react';
import { useAccessibility, useSpeechInput } from '../../context/AccessibilityContext';

const ASSISTANT_COPY = {
  en: {
    title: 'Voice registration assistant',
    welcome: 'Welcome to FarmConnect AI. I can help you complete your registration.',
    start: 'Start Voice Assistant',
    chooseLanguage: 'Assistant language',
    step: (current, total) => `Step ${current} of ${total}`,
    role: 'Are you registering as a Farmer or Worker? Choose the matching account card below. The existing Machinery / Equipment Provider option is also available.',
    name: 'Enter your full name. Speak it clearly or type it, then check the spelling.',
    mobile: 'Enter your mobile number. Check every digit before continuing.',
    village: 'Enter your village or town.',
    district: 'Choose the district where you live or work.',
    state: 'Enter your state.',
    workerDetails: 'Choose all agricultural activities you can do. Then enter your expected daily wage and select the days you are available. You may choose more than one skill.',
    farmerDetails: 'This sign-up form does not collect farm or crop details. Complete registration first; you can add profile details and post jobs from your farmer dashboard.',
    providerDetails: 'Enter your equipment business or provider name. You can add machinery listings from your provider dashboard after registration.',
    account: 'Enter an email address you can access. Create and confirm your password by typing it privately. Do not speak your password.',
    terms: 'Read and accept the terms and privacy policy before submitting your registration.',
    finish: 'Review your details and press the Register button. After successful registration, sign in with your new account.',
    previous: 'Previous',
    next: 'Next',
    pause: 'Pause',
    resume: 'Resume',
    repeat: 'Repeat',
    stop: 'Stop',
    speakInstruction: 'Read this step aloud',
    startListening: 'Speak an answer for this step',
    stopListening: 'Stop listening',
    unsupportedSpeech: 'Text-to-speech is not supported in this browser. You can follow the written steps and continue typing.',
    speechError: 'The browser could not speak this instruction. Please continue using the written guidance.',
    roleLabel: 'Account type',
    nameLabel: 'Full name',
    mobileLabel: 'Mobile number',
    villageLabel: 'Village or town',
    districtLabel: 'District',
    stateLabel: 'State',
    detailsLabel: 'Work skills or profile details',
    accountLabel: 'Email and password',
    termsLabel: 'Terms and privacy',
    finishLabel: 'Complete registration'
  },
  kn: {
    title: 'ಧ್ವನಿ ನೋಂದಣಿ ಸಹಾಯಕ',
    welcome: 'FarmConnect AI ಗೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ನೋಂದಣಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.',
    start: 'ಧ್ವನಿ ಸಹಾಯಕವನ್ನು ಪ್ರಾರಂಭಿಸಿ',
    chooseLanguage: 'ಸಹಾಯಕ ಭಾಷೆ',
    step: (current, total) => `${total} ಹಂತಗಳಲ್ಲಿ ${current}ನೇ ಹಂತ`,
    role: 'ನೀವು ರೈತರಾಗಿ ಅಥವಾ ಕೃಷಿ ಕಾರ್ಮಿಕರಾಗಿ ನೋಂದಾಯಿಸುತ್ತಿದ್ದೀರಾ? ಕೆಳಗಿನ ಸೂಕ್ತ ಖಾತೆ ಕಾರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ. ಈಗಿರುವ ಯಂತ್ರೋಪಕರಣ ಒದಗಿಸುವವರ ಆಯ್ಕೆಯೂ ಇದೆ.',
    name: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ. ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ; ನಂತರ ಅಕ್ಷರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    mobile: 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ. ಮುಂದುವರಿಯುವ ಮೊದಲು ಎಲ್ಲ ಅಂಕಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    village: 'ನಿಮ್ಮ ಗ್ರಾಮ ಅಥವಾ ಪಟ್ಟಣವನ್ನು ನಮೂದಿಸಿ.',
    district: 'ನೀವು ವಾಸಿಸುವ ಅಥವಾ ಕೆಲಸ ಮಾಡುವ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    state: 'ನಿಮ್ಮ ರಾಜ್ಯವನ್ನು ನಮೂದಿಸಿ.',
    workerDetails: 'ನೀವು ಮಾಡಬಲ್ಲ ಎಲ್ಲಾ ಕೃಷಿ ಕೆಲಸಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ. ನಂತರ ನಿರೀಕ್ಷಿತ ದಿನಗೂಲಿಯನ್ನು ನಮೂದಿಸಿ ಮತ್ತು ಲಭ್ಯವಿರುವ ದಿನಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಕೌಶಲ್ಯ ಆಯ್ಕೆಮಾಡಬಹುದು.',
    farmerDetails: 'ಈ ನೋಂದಣಿ ಫಾರ್ಮ್‌ನಲ್ಲಿ ಜಮೀನು ಅಥವಾ ಬೆಳೆ ವಿವರಗಳನ್ನು ಕೇಳುವುದಿಲ್ಲ. ಮೊದಲು ನೋಂದಣಿ ಮುಗಿಸಿ; ನಂತರ ರೈತರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಪ್ರೊಫೈಲ್ ವಿವರ ಸೇರಿಸಿ ಕೆಲಸ ಪ್ರಕಟಿಸಬಹುದು.',
    providerDetails: 'ನಿಮ್ಮ ಯಂತ್ರೋಪಕರಣ ವ್ಯವಹಾರ ಅಥವಾ ಒದಗಿಸುವವರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ. ನೋಂದಣಿಯ ನಂತರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಯಂತ್ರಗಳ ಪಟ್ಟಿಯನ್ನು ಸೇರಿಸಬಹುದು.',
    account: 'ನೀವು ಬಳಸುವ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ. ಗುಪ್ತಪದವನ್ನು ಖಾಸಗಿಯಾಗಿ ಟೈಪ್ ಮಾಡಿ ದೃಢೀಕರಿಸಿ. ಗುಪ್ತಪದವನ್ನು ಹೇಳಬೇಡಿ.',
    terms: 'ನೋಂದಣಿ ಕಳುಹಿಸುವ ಮೊದಲು ನಿಯಮಗಳು ಮತ್ತು ಗೌಪ್ಯತಾ ನೀತಿಯನ್ನು ಓದಿ ಒಪ್ಪಿಕೊಳ್ಳಿ.',
    finish: 'ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ನೋಂದಣಿ ಗುಂಡಿಯನ್ನು ಒತ್ತಿ. ನೋಂದಣಿ ಯಶಸ್ವಿಯಾದ ನಂತರ ಹೊಸ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    previous: 'ಹಿಂದಿನದು',
    next: 'ಮುಂದೆ',
    pause: 'ವಿರಾಮ',
    resume: 'ಮುಂದುವರಿಸಿ',
    repeat: 'ಮತ್ತೆ ಕೇಳಿ',
    stop: 'ನಿಲ್ಲಿಸಿ',
    speakInstruction: 'ಈ ಹಂತವನ್ನು ಓದಿ ಕೇಳಿಸಿ',
    startListening: 'ಈ ಹಂತದ ಉತ್ತರವನ್ನು ಹೇಳಿ',
    stopListening: 'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
    unsupportedSpeech: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಪಠ್ಯದಿಂದ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಬರೆದಿರುವ ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ ಟೈಪ್ ಮಾಡಬಹುದು.',
    speechError: 'ಬ್ರೌಸರ್ ಈ ಸೂಚನೆಯನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬರೆದಿರುವ ಸೂಚನೆಯನ್ನು ಅನುಸರಿಸಿ.',
    roleLabel: 'ಖಾತೆಯ ವಿಧ',
    nameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
    mobileLabel: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    villageLabel: 'ಗ್ರಾಮ ಅಥವಾ ಪಟ್ಟಣ',
    districtLabel: 'ಜಿಲ್ಲೆ',
    stateLabel: 'ರಾಜ್ಯ',
    detailsLabel: 'ಕೆಲಸದ ಕೌಶಲ್ಯ ಅಥವಾ ಪ್ರೊಫೈಲ್ ವಿವರ',
    accountLabel: 'ಇಮೇಲ್ ಮತ್ತು ಗುಪ್ತಪದ',
    termsLabel: 'ನಿಯಮಗಳು ಮತ್ತು ಗೌಪ್ಯತೆ',
    finishLabel: 'ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಿ'
  },
  hi: {
    title: 'आवाज़ से पंजीकरण सहायक',
    welcome: 'FarmConnect AI में आपका स्वागत है। मैं आपका पंजीकरण पूरा करने में मदद करूँगा।',
    start: 'वॉइस असिस्टेंट शुरू करें',
    chooseLanguage: 'सहायक की भाषा',
    step: (current, total) => `${total} में से चरण ${current}`,
    role: 'क्या आप किसान या कृषि श्रमिक के रूप में पंजीकरण कर रहे हैं? नीचे सही खाता चुनें। मशीनरी / उपकरण प्रदाता का विकल्प भी उपलब्ध है।',
    name: 'अपना पूरा नाम लिखें। साफ़ बोलें या टाइप करें, फिर वर्तनी जाँचें।',
    mobile: 'अपना मोबाइल नंबर लिखें। आगे बढ़ने से पहले हर अंक जाँचें।',
    village: 'अपने गाँव या कस्बे का नाम लिखें।',
    district: 'जहाँ आप रहते या काम करते हैं, वह जिला चुनें।',
    state: 'अपने राज्य का नाम लिखें।',
    workerDetails: 'वे सभी कृषि गतिविधियाँ चुनें जो आप कर सकते हैं। फिर अपनी अपेक्षित दैनिक मज़दूरी लिखें और उपलब्ध दिनों को चुनें। आप एक से अधिक कौशल चुन सकते हैं।',
    farmerDetails: 'इस पंजीकरण फ़ॉर्म में खेत या फसल का विवरण नहीं माँगा जाता। पहले पंजीकरण पूरा करें; फिर किसान डैशबोर्ड में प्रोफ़ाइल का विवरण जोड़कर काम पोस्ट कर सकते हैं।',
    providerDetails: 'अपने उपकरण व्यवसाय या प्रदाता का नाम लिखें। पंजीकरण के बाद प्रदाता डैशबोर्ड में मशीनों की सूची जोड़ सकते हैं।',
    account: 'ऐसा ईमेल पता लिखें जिसे आप खोल सकें। अपना पासवर्ड निजी रूप से टाइप करके पुष्टि करें। पासवर्ड बोलकर न बताएं।',
    terms: 'पंजीकरण भेजने से पहले सेवा की शर्तें और गोपनीयता नीति पढ़कर स्वीकार करें।',
    finish: 'अपने विवरण जाँचें और Register बटन दबाएँ। पंजीकरण सफल होने के बाद नए खाते से साइन इन करें।',
    previous: 'पिछला',
    next: 'अगला',
    pause: 'रोकें',
    resume: 'फिर शुरू करें',
    repeat: 'दोहराएँ',
    stop: 'बंद करें',
    speakInstruction: 'यह चरण सुनें',
    startListening: 'इस चरण का उत्तर बोलें',
    stopListening: 'सुनना बंद करें',
    unsupportedSpeech: 'इस ब्राउज़र में टेक्स्ट को आवाज़ में पढ़ना उपलब्ध नहीं है। लिखे हुए निर्देश पढ़कर टाइप करें।',
    speechError: 'ब्राउज़र यह निर्देश नहीं पढ़ पाया। लिखे हुए निर्देश पढ़कर आगे बढ़ें।',
    roleLabel: 'खाते का प्रकार',
    nameLabel: 'पूरा नाम',
    mobileLabel: 'मोबाइल नंबर',
    villageLabel: 'गाँव या कस्बा',
    districtLabel: 'जिला',
    stateLabel: 'राज्य',
    detailsLabel: 'काम के कौशल या प्रोफ़ाइल का विवरण',
    accountLabel: 'ईमेल और पासवर्ड',
    termsLabel: 'शर्तें और गोपनीयता',
    finishLabel: 'पंजीकरण पूरा करें'
  }
};

const REGISTRATION_STEPS = [
  ['role', 'roleLabel', 'register-role-selection', true],
  ['name', 'nameLabel', 'register-full-name', true],
  ['mobile', 'mobileLabel', 'register-mobile', true],
  ['village', 'villageLabel', 'register-village', true],
  ['district', 'districtLabel', 'register-district', false],
  ['state', 'stateLabel', 'register-state', true],
  ['details', 'detailsLabel', 'worker-details-heading', true],
  ['account', 'accountLabel', 'register-email', false],
  ['terms', 'termsLabel', 'register-terms', false],
  ['finish', 'finishLabel', 'register-submit-button', false]
];

export const RegistrationInstructionSpeakerButton = ({
  label,
  text,
  language,
  onUnsupported,
  onSpoken
}) => {
  const { speak } = useAccessibility();

  const handleSpeak = () => {
    if (!speak(text, language)) onUnsupported();
    else onSpoken?.();
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={label}
      title={label}
      className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg text-forest-700 hover:bg-fresh-50 focus:outline-none focus:ring-2 focus:ring-forest-600"
    >
      <Volume2 className="h-4 w-4" aria-hidden="true" />
    </button>
  );
};

const RegistrationVoiceAssistant = ({
  role,
  onFocusTarget,
  onVoiceTranscript,
  language,
  onLanguageChange
}) => {
  const copy = ASSISTANT_COPY[language] || ASSISTANT_COPY.en;
  const { listening, speechError, start, stop: stopListening } = useSpeechInput();
  const utteranceRef = useRef(null);
  const lastSpokenRef = useRef('');
  const [started, setStarted] = useState(false);
  const [speechStatus, setSpeechStatus] = useState('idle');
  const [assistantError, setAssistantError] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => () => {
    window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    window.speechSynthesis?.cancel();
    stopListening();
    utteranceRef.current = null;
    setSpeechStatus('idle');
  }, [language, stopListening]);

  const steps = REGISTRATION_STEPS.map(([key, labelKey, focusId, canListen]) => {
    const instructionKey = key === 'details'
      ? role === 'worker'
        ? 'workerDetails'
        : role === 'equipment_provider'
          ? 'providerDetails'
          : 'farmerDetails'
      : key;
    return {
      key,
      label: copy[labelKey],
      instruction: copy[instructionKey],
      focusId: key === 'details' && role !== 'worker'
        ? role === 'equipment_provider' ? 'provider-business-name' : 'register-email'
        : focusId,
      canListen: canListen && (key !== 'details' || role !== 'farmer')
    };
  });
  const currentStep = steps[stepIndex] || steps[0];

  const speakText = (text) => {
    if (
      typeof window === 'undefined' ||
      !window.speechSynthesis ||
      !window.SpeechSynthesisUtterance
    ) {
      setAssistantError(copy.unsupportedSpeech);
      setSpeechStatus('idle');
      return false;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.9;
      utterance.onend = () => {
        if (utteranceRef.current === utterance) setSpeechStatus('idle');
      };
      utterance.onerror = () => {
        if (utteranceRef.current === utterance) {
          setSpeechStatus('idle');
          setAssistantError(copy.speechError);
        }
      };
      utteranceRef.current = utterance;
      lastSpokenRef.current = text;
      setAssistantError('');
      setSpeechStatus('speaking');
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      setSpeechStatus('idle');
      setAssistantError(copy.speechError);
      return false;
    }
  };

  const speakCurrentStep = (index = stepIndex, includeWelcome = false) => {
    const target = steps[index];
    if (!target) return;
    const stepNumber = copy.step(index + 1, steps.length);
    const message = includeWelcome
      ? `${copy.welcome} ${stepNumber}. ${target.label}. ${target.instruction}`
      : `${stepNumber}. ${target.label}. ${target.instruction}`;
    speakText(message);
  };

  const handleStart = () => {
    setStarted(true);
    setStepIndex(0);
    setVoiceFeedback('');
    onFocusTarget(steps[0].focusId);
    speakCurrentStep(0, true);
  };

  const moveToStep = (index) => {
    const nextIndex = Math.max(0, Math.min(index, steps.length - 1));
    if (listening) stopListening();
    setStepIndex(nextIndex);
    setVoiceFeedback('');
    onFocusTarget(steps[nextIndex].focusId);
    if (started) speakCurrentStep(nextIndex);
  };

  const handleMicrophone = () => {
    setVoiceFeedback('');
    if (listening) {
      stopListening();
      return;
    }
    start((transcript) => {
      const feedback = onVoiceTranscript(currentStep.key, transcript);
      setVoiceFeedback(feedback || '');
    }, language);
  };

  const handlePause = () => {
    window.speechSynthesis?.pause();
    setSpeechStatus('paused');
  };

  const handleResume = () => {
    window.speechSynthesis?.resume();
    setSpeechStatus('speaking');
  };

  const handleStop = () => {
    window.speechSynthesis?.cancel();
    if (listening) stopListening();
    utteranceRef.current = null;
    setSpeechStatus('idle');
  };

  const handleRepeat = () => {
    if (lastSpokenRef.current) speakText(lastSpokenRef.current);
    else speakCurrentStep();
  };

  return (
    <section
      aria-labelledby="registration-assistant-title"
      className="rounded-2xl border border-fresh-200 bg-fresh-50/70 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-700 text-white">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 id="registration-assistant-title" className="text-sm font-extrabold text-forest-900">
              {copy.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-stone-700" aria-live="polite">
              {copy.welcome}
            </p>
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-forest-900">
          <span>{copy.chooseLanguage}</span>
          <select
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
            aria-label={copy.chooseLanguage}
            className="min-h-10 rounded-lg border border-forest-200 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-fresh-600"
          >
            <option value="en">English</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>
      </div>

      {!started ? (
        <button
          type="button"
          onClick={handleStart}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-forest-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:ring-offset-2"
        >
          <Play className="h-5 w-5" aria-hidden="true" />
          {copy.start}
        </button>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="rounded-xl border border-fresh-200 bg-white p-3" aria-live="polite">
            <p className="text-xs font-bold uppercase tracking-wide text-forest-700">
              {copy.step(stepIndex + 1, steps.length)}
            </p>
            <p className="mt-1 text-sm font-bold text-forest-900">{currentStep.label}</p>
            <p className="mt-1 text-sm leading-relaxed text-stone-700">{currentStep.instruction}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakCurrentStep()}
              aria-label={copy.speakInstruction}
              title={copy.speakInstruction}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-forest-200 bg-white px-3 text-sm font-bold text-forest-800 hover:bg-forest-50 focus:outline-none focus:ring-2 focus:ring-forest-600"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              {copy.speakInstruction}
            </button>
            {currentStep.canListen && (
              <button
                type="button"
                onClick={handleMicrophone}
                aria-label={listening ? copy.stopListening : copy.startListening}
                aria-pressed={listening}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-forest-600 ${
                  listening
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : 'border-fresh-300 bg-fresh-50 text-forest-800 hover:bg-fresh-100'
                }`}
              >
                {listening
                  ? <MicOff className="h-4 w-4" aria-hidden="true" />
                  : <Mic className="h-4 w-4" aria-hidden="true" />}
                {listening ? copy.stopListening : copy.startListening}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2" aria-label="Speech playback controls">
            <button
              type="button"
              onClick={handlePause}
              disabled={speechStatus !== 'speaking'}
              aria-label={copy.pause}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
            >
              <Pause className="h-4 w-4" aria-hidden="true" />{copy.pause}
            </button>
            <button
              type="button"
              onClick={handleResume}
              disabled={speechStatus !== 'paused'}
              aria-label={copy.resume}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
            >
              <Play className="h-4 w-4" aria-hidden="true" />{copy.resume}
            </button>
            <button
              type="button"
              onClick={handleRepeat}
              aria-label={copy.repeat}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />{copy.repeat}
            </button>
            <button
              type="button"
              onClick={handleStop}
              aria-label={copy.stop}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />{copy.stop}
            </button>
          </div>

          <div className="flex flex-wrap justify-between gap-2 border-t border-fresh-100 pt-3">
            <button
              type="button"
              onClick={() => moveToStep(stepIndex - 1)}
              disabled={stepIndex === 0}
              className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-bold text-forest-800 hover:bg-fresh-100 disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />{copy.previous}
            </button>
            <button
              type="button"
              onClick={() => moveToStep(stepIndex + 1)}
              disabled={stepIndex === steps.length - 1}
              className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-forest-700 px-4 text-sm font-bold text-white hover:bg-forest-800 disabled:opacity-50"
            >
              {copy.next}<ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {(assistantError || speechError || voiceFeedback || listening) && (
            <div aria-live="polite" className="space-y-1">
              {assistantError && <p role="status" className="text-sm text-amber-800">{assistantError}</p>}
              {speechError && <p role="status" className="text-sm text-red-700">{speechError}</p>}
              {voiceFeedback && <p role="status" className="text-sm text-forest-800">{voiceFeedback}</p>}
              {listening && <p role="status" className="text-sm font-semibold text-forest-800">{copy.startListening}…</p>}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default RegistrationVoiceAssistant;
