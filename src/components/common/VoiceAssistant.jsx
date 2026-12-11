import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Mic, MicOff, Minus, MessageCircle, Send, Trash2, Volume2, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../constants/languages';
import { useAccessibility, useSpeechInput } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const VoiceAssistant = () => {
  const { language, setLanguage, t, speak } = useAccessibility();
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const { listening, speechError, start, stop } = useSpeechInput();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');

  const sendMessage = async (event, suggestedQuestion) => {
    event?.preventDefault();
    const content = (suggestedQuestion || input).trim();
    if (!content || sending) return;

    const conversation = [
      ...messages.map(({ role: messageRole, content: messageContent }) => ({
        role: messageRole,
        content: messageContent
      })),
      { role: 'user', content }
    ].slice(-12);
    setMessages(conversation);
    setInput('');
    setSending(true);
    setError('');
    try {
      const response = await api.chatWithAssistant(language, conversation);
      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: response.reply,
          suggestedAction: response.suggested_action,
          provider: response.provider,
          language: response.language || language,
          notice: response.notice,
          workerMatches: response.worker_matches || [],
          jobMatches: response.job_matches || []
        }
      ]);
      speak(response.reply, response.language || language);
    } catch (requestError) {
      setError(requestError.message || t('assistantError'));
    } finally {
      setSending(false);
    }
  };

  const readNotifications = async () => {
    try {
      const notifications = await api.getNotifications();
      const unread = notifications.filter((notification) => !notification.is_read);
      const summary = unread.length
        ? unread.map((notification) => `${notification.title}. ${notification.message}`).join(' ')
        : t('assistantNoNotifications');
      setMessages((previous) => [...previous, { role: 'assistant', content: summary }]);
      speak(summary);
    } catch (requestError) {
      setError(requestError.message || t('assistantError'));
    }
  };

  const openSuggestedAction = (action) => {
    if (action === 'post_job' && role === 'farmer') {
      navigate('/farmer/dashboard?action=post-job');
    } else if (action === 'find_jobs' && role === 'worker') {
      navigate('/jobs/discover');
    }
  };

  const handleMicrophone = () => {
    if (listening) {
      stop();
    } else {
      start((transcript) => setInput(transcript));
    }
  };

  const suggestedQuestions = role === 'farmer'
    ? [t('assistantSuggestedWorkers'), t('assistantSuggestedHelp')]
    : role === 'worker'
      ? [t('assistantSuggestedJobs'), t('assistantSuggestedHelp')]
      : [t('assistantSuggestedHelp')];

  const sourceLabel = (provider) => {
    if (provider === 'database') return t('assistantSourceDatabase');
    if (provider === 'configured_ai') return t('assistantSourceAI');
    return t('assistantSourceFallback');
  };

  return (
    <div className="fixed bottom-20 right-4 z-[60] md:bottom-6 md:right-6">
      {isOpen && !isMinimized && (
        <section
          aria-label={t('assistantTitle')}
          className="mb-3 flex h-[min(70vh,34rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-forest-200 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-forest-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-fresh-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-extrabold">{t('assistantTitle')}</h2>
                <p className="text-xs text-forest-100">{t('assistantSubtitle')}</p>
              </div>
            </div>
            <div className="flex items-center">
              <label className="sr-only" htmlFor="assistant-language">{t('chooseLanguage')}</label>
              <select
                id="assistant-language"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                aria-label={t('chooseLanguage')}
                className="mr-1 max-w-24 rounded-lg border border-forest-600 bg-forest-700 px-2 py-1 text-xs text-white"
              >
                {SUPPORTED_LANGUAGES.map((item) => (
                  <option key={item.code} value={item.code}>{item.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setMessages([])}
                aria-label={t('assistantClearHistory')}
                className="rounded-lg p-2 hover:bg-forest-700"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                aria-label={t('assistantMinimize')}
                className="rounded-lg p-2 hover:bg-forest-700"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => { setIsOpen(false); setIsMinimized(false); }}
                aria-label={t('assistantClose')}
                className="rounded-lg p-2 hover:bg-forest-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-cream-100 p-3" aria-live="polite">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-white p-3 text-sm text-stone-700 shadow-sm">
                  {t('assistantGreeting')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      disabled={sending}
                      onClick={() => sendMessage(undefined, question)}
                      className="rounded-full border border-forest-200 bg-white px-3 py-2 text-left text-xs font-semibold text-forest-800 shadow-sm hover:bg-fresh-50 disabled:opacity-50"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[90%] rounded-2xl p-3 text-sm shadow-sm ${
                  message.role === 'user'
                    ? 'ml-auto bg-forest-700 text-white'
                    : 'bg-white text-stone-800'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.role === 'assistant' && message.provider && (
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-stone-500">
                    {sourceLabel(message.provider)}
                  </p>
                )}
                {message.notice && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">{message.notice}</p>
                )}
                {message.workerMatches?.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <h3 className="text-xs font-bold text-forest-800">{t('assistantWorkerMatches')}</h3>
                    {message.workerMatches.map((worker) => (
                      <article key={worker.worker_id} className="rounded-xl border border-forest-100 bg-forest-50 p-3 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-stone-900">{worker.name}</h4>
                          <span className="shrink-0 rounded-full bg-fresh-100 px-2 py-1 font-bold text-forest-800">
                            {worker.matching_percentage}% {t('assistantMatch')}
                          </span>
                        </div>
                        <p className="mt-1 text-stone-600">
                          {[worker.village, worker.district].filter(Boolean).join(', ')}
                        </p>
                        <p className="mt-1 text-stone-700">
                          {worker.skills?.length ? worker.skills.join(', ') : '—'}
                        </p>
                        <p className="mt-1 text-stone-700">
                          {t('assistantExperience')}: {worker.years_of_experience} {t('assistantExperienceYears')}
                        </p>
                        <p className="mt-1 text-stone-700">
                          {t('assistantAvailability')}: {worker.availability_status}
                          {' · '}{t('wage')}: {worker.expected_wage}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
                {message.jobMatches?.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <h3 className="text-xs font-bold text-forest-800">{t('assistantJobMatches')}</h3>
                    {message.jobMatches.map((job) => (
                      <article key={job.job_id} className="rounded-xl border border-forest-100 bg-forest-50 p-3 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-stone-900">{job.title}</h4>
                          <span className="shrink-0 rounded-full bg-fresh-100 px-2 py-1 font-bold text-forest-800">
                            {job.matching_percentage}% {t('assistantMatch')}
                          </span>
                        </div>
                        <p className="mt-1 text-stone-700">{job.activity} · {t('assistantCrop')}: {job.crop_type}</p>
                        <p className="mt-1 text-stone-600">{job.work_location} · {t('assistantDate')}: {job.work_date}</p>
                        <p className="mt-1 text-stone-700">{t('wage')}: ₹{job.wage_per_worker} / {job.wage_type}</p>
                      </article>
                    ))}
                  </div>
                )}
                {message.role === 'assistant' && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speak(message.content)}
                      aria-label={t('listen')}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-bold text-forest-700 hover:bg-forest-50"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      {t('listen')}
                    </button>
                    {message.suggestedAction && (
                      <button
                        type="button"
                        onClick={() => openSuggestedAction(message.suggestedAction)}
                        className="min-h-9 rounded-lg bg-fresh-100 px-2 text-xs font-bold text-forest-800 hover:bg-fresh-200"
                      >
                        {message.suggestedAction === 'post_job'
                          ? t('assistantActionPostJob')
                          : t('assistantActionFindJobs')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <p role="status" className="rounded-xl bg-white p-3 text-sm text-stone-600">
                {t('assistantThinking')}
              </p>
            )}
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={readNotifications}
              className="mx-3 mb-2 min-h-10 rounded-xl border border-forest-200 px-3 text-xs font-bold text-forest-800 hover:bg-forest-50"
            >
              {t('assistantReadNotifications')}
            </button>
          )}

          {listening && (
            <p role="status" className="px-3 pb-1 text-xs font-semibold text-forest-700">
              {t('listening')}
            </p>
          )}
          {speechError && <p role="status" className="px-3 pb-1 text-xs text-red-700">{speechError}</p>}
          <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-stone-100 bg-white p-3">
            <button
              type="button"
              onClick={handleMicrophone}
              aria-label={listening ? t('stopListening') : t('assistantMic')}
              title={listening ? t('stopListening') : t('assistantMic')}
              aria-pressed={listening}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                listening ? 'animate-pulse bg-red-100 text-red-700' : 'bg-fresh-100 text-forest-800'
              }`}
            >
              {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={t('assistantPlaceholder')}
              aria-label={t('assistantPlaceholder')}
              maxLength={1000}
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-stone-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-fresh-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label={t('assistantSend')}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-700 text-white disabled:opacity-50"
            >
              <Send className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {isOpen && isMinimized ? (
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          aria-label={t('assistantOpen')}
          className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-forest-700 text-white shadow-xl"
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </button>
      ) : !isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={t('assistantOpen')}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-fresh-600 text-white shadow-xl transition hover:scale-105 hover:bg-fresh-700 focus:outline-none focus:ring-4 focus:ring-fresh-300"
        >
          <Mic className="h-6 w-6" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
};

export default VoiceAssistant;
