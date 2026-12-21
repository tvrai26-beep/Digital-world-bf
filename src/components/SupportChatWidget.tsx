import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  History,
  ImagePlus,
  MessageSquareText,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DEFAULT_KB_ARTICLES } from '../data/defaultKb';
import { KB_CATEGORY_LABELS, type KbArticle, type KbCategory } from '../types/senpremium';
import { getSupportThreadMessages, matchKbArticles } from '../utils/storeLogic';
import { compressSupportImage } from '../utils/imageCompress';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  imageDataUrl?: string;
  createdAtMs?: number;
  relatedArticles?: KbArticle[];
  canSubmitQuestion?: boolean;
  originalQuery?: string;
}

const QUICK_CATEGORIES: KbCategory[] = ['paiement', 'livraison', 'commande', 'activation', 'compte'];

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'bot',
  text: 'Bonjour ! Bienvenue sur l’assistance Digital World BF. Choisissez un sujet, posez votre question ou envoyez une photo / capture d’écran. Votre historique reste enregistré.',
};

function getHistoryStorageKey(uid?: string | null): string {
  return `dwbf_chat_history_v1_${uid || 'guest'}`;
}

function loadChatHistory(storageKey: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return [WELCOME_MESSAGE];
}

function persistChatHistory(storageKey: string, messages: ChatMessage[]): void {
  try {
    // Keep the most recent 60 messages to stay well within localStorage quota
    const trimmed = messages.slice(-60);
    localStorage.setItem(storageKey, JSON.stringify(trimmed));
  } catch {
    // If quota exceeded due to many images, keep recent 15 messages
    try {
      const compact = messages.slice(-15).map((m, idx, arr) =>
        idx < arr.length - 5 ? { ...m, imageDataUrl: undefined } : m
      );
      localStorage.setItem(storageKey, JSON.stringify(compact));
    } catch {
      // Ignore unrecoverable storage quota errors
    }
  }
}

export const SupportChatWidget: React.FC = () => {
  const {
    isChatOpen,
    setChatOpen,
    kbArticles,
    supportQuestions,
    user,
    navigate,
    submitSupportQuestion,
    clientReplySupportQuestion,
    showToast,
  } = useStore();

  const storageKey = getHistoryStorageKey(user?.uid);

  // Fall back smoothly to local default KB articles if the database has not been seeded yet
  const effectiveArticles: KbArticle[] = useMemo(() => {
    const published = kbArticles.filter((a) => a.published);
    if (published.length > 0) return published;
    return DEFAULT_KB_ARTICLES.map((a, idx) => ({
      id: `default-${idx}`,
      category: a.category,
      title: a.title,
      keywords: a.keywords,
      answer: a.answer,
      published: true,
      createdAtMs: 0,
      updatedAtMs: 0,
    }));
  }, [kbArticles]);

  const [view, setView] = useState<'chat' | 'history'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatHistory(storageKey));
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [submittedQueries, setSubmittedQueries] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reload persistent history when user logs in / switches account
  useEffect(() => {
    setMessages(loadChatHistory(storageKey));
  }, [storageKey]);

  // Save chat history on every change so it stays intact across reloads & page changes
  useEffect(() => {
    persistChatHistory(storageKey, messages);
  }, [storageKey, messages]);

  const scrollToBottom = () => {
    window.setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  useEffect(() => {
    if (isChatOpen && view === 'chat') {
      scrollToBottom();
    }
  }, [isChatOpen, view]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCompressing(true);
    try {
      const compressed = await compressSupportImage(file);
      setPendingImage(compressed);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Impossible d’ajouter cette photo.');
    } finally {
      setCompressing(false);
    }
  };

  const handleSelectArticle = (article: KbArticle) => {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: article.title, createdAtMs: Date.now() },
      { id: `b-${Date.now() + 1}`, sender: 'bot', text: article.answer, createdAtMs: Date.now() },
    ]);
    scrollToBottom();
  };

  const handleSelectCategory = (cat: KbCategory) => {
    const matches = effectiveArticles.filter((a) => a.category === cat);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: KB_CATEGORY_LABELS[cat], createdAtMs: Date.now() },
      matches.length > 0
        ? {
            id: `b-${Date.now() + 1}`,
            sender: 'bot',
            text: `Voici les réponses disponibles pour « ${KB_CATEGORY_LABELS[cat]} » :`,
            relatedArticles: matches.slice(0, 4),
            createdAtMs: Date.now(),
          }
        : {
            id: `b-${Date.now() + 1}`,
            sender: 'bot',
            text: 'Aucun article n’est encore publié dans cette catégorie. Posez votre question ci-dessous.',
            canSubmitQuestion: true,
            originalQuery: KB_CATEGORY_LABELS[cat],
            createdAtMs: Date.now(),
          },
    ]);
    scrollToBottom();
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    const img = pendingImage;
    if (!q && !img) return;

    const userText = q || '📷 Photo jointe';
    const userMsgId = `u-${Date.now()}`;
    setInput('');
    setPendingImage(null);
    setView('chat');

    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: 'user',
        text: userText,
        imageDataUrl: img ?? undefined,
        createdAtMs: Date.now(),
      },
    ]);
    scrollToBottom();

    // If a photo is attached, send it straight to the support team when logged in
    if (img) {
      if (!user) {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-img-${Date.now()}`,
            sender: 'bot',
            text: 'Votre photo est bien conservée dans l’historique de ce chat. Connectez-vous pour la transmettre à notre équipe d’assistance.',
            canSubmitQuestion: true,
            originalQuery: userText,
            imageDataUrl: img,
            createdAtMs: Date.now(),
          },
        ]);
        scrollToBottom();
        return;
      }

      setSubmitting(true);
      try {
        const latestOpen = supportQuestions.find((sq) => sq.status === 'ouvert');
        if (latestOpen) {
          await clientReplySupportQuestion(latestOpen, userText, img);
        } else {
          await submitSupportQuestion(userText, img);
        }
        setMessages((prev) => [
          ...prev,
          {
            id: `b-img-ok-${Date.now()}`,
            sender: 'bot',
            text: 'Merci ! Votre photo et votre message ont été transmis à notre équipe. Vous retrouverez tout l’échange dans l’onglet « Historique » et dans « Mon compte ».',
            createdAtMs: Date.now(),
          },
        ]);
        scrollToBottom();
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const matches = matchKbArticles(effectiveArticles, q);
    if (matches.length > 0) {
      const top = matches[0];
      const others = matches.slice(1);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now() + 1}`,
          sender: 'bot',
          text: top.answer,
          relatedArticles: others.length > 0 ? others : undefined,
          canSubmitQuestion: true,
          originalQuery: q,
          createdAtMs: Date.now(),
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now() + 1}`,
          sender: 'bot',
          text: 'Je n’ai pas trouvé de réponse exacte dans notre base de connaissances pour cette question.',
          canSubmitQuestion: true,
          originalQuery: q,
          createdAtMs: Date.now(),
        },
      ]);
    }
    scrollToBottom();
  };

  const handleSaveQuestion = async (queryText: string, msgId: string, imageDataUrl?: string) => {
    if (!user) {
      setChatOpen(false);
      navigate('/signin');
      return;
    }
    setSubmitting(true);
    try {
      await submitSupportQuestion(queryText, imageDataUrl);
      setSubmittedQueries((prev) => ({ ...prev, [msgId]: true }));
      setMessages((prev) => [
        ...prev,
        {
          id: `b-saved-${Date.now()}`,
          sender: 'bot',
          text: 'Merci ! Votre demande a été enregistrée. Vous recevrez une notification dès qu’une réponse sera publiée et l’historique reste consultable à tout moment. Pour continuer la conversation, ouvrez l’onglet Notifications (cloche en haut du site) puis cliquez sur « Voir mon espace client ».',
          createdAtMs: Date.now(),
        },
      ]);
      scrollToBottom();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-40">
      {isChatOpen ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Chat d'assistance Digital World BF"
          className="w-[calc(100vw-1.5rem)] max-w-[390px] h-[540px] max-h-[82dvh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#14202C] text-white px-4 py-3 flex items-center justify-between border-b-4 border-[#009E49]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#009E49] flex items-center justify-center shrink-0">
                <MessageSquareText className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-display font-bold text-sm leading-tight">Assistance Digital World BF</p>
                <p className="text-[11px] text-emerald-300 flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  Messages, photos &amp; historique sauvegardé
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Fermer le chat d'assistance"
              className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat / Historique tabs */}
          <div className="flex border-b border-slate-200 bg-white text-xs font-bold">
            <button
              type="button"
              onClick={() => setView('chat')}
              className={`flex-1 py-2.5 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                view === 'chat'
                  ? 'text-[#009E49] border-b-2 border-[#009E49] bg-emerald-50/40'
                  : 'text-slate-500 hover:text-[#14202C]'
              }`}
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              Discussion
            </button>
            <button
              type="button"
              onClick={() => setView('history')}
              className={`flex-1 py-2.5 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                view === 'history'
                  ? 'text-[#009E49] border-b-2 border-[#009E49] bg-emerald-50/40'
                  : 'text-slate-500 hover:text-[#14202C]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Historique ({user ? supportQuestions.length : Math.max(0, messages.length - 1)})
            </button>
          </div>

          {view === 'chat' ? (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70">
                {/* Quick topic pills */}
                <div className="flex flex-wrap gap-1.5 pb-1">
                  {QUICK_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className="px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-[#009E49] hover:text-[#009E49] text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      {KB_CATEGORY_LABELS[cat]}
                    </button>
                  ))}
                </div>

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs space-y-2 ${
                        msg.sender === 'user'
                          ? 'bg-[#009E49] text-white rounded-br-sm'
                          : 'bg-white text-[#14202C] border border-slate-200/80 rounded-bl-sm'
                      }`}
                    >
                      {msg.imageDataUrl && msg.sender === 'user' && (
                        <button
                          type="button"
                          onClick={() => setLightboxSrc(msg.imageDataUrl!)}
                          className="block rounded-xl overflow-hidden border border-white/20 cursor-pointer"
                          aria-label="Agrandir la photo envoyée"
                        >
                          <img
                            src={msg.imageDataUrl}
                            alt="Photo envoyée au support"
                            className="max-h-44 w-auto object-cover"
                          />
                        </button>
                      )}
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {msg.relatedArticles && msg.relatedArticles.length > 0 && (
                        <div className="pt-2 border-t border-slate-100 space-y-1.5">
                          {msg.relatedArticles.map((art) => (
                            <button
                              key={art.id}
                              type="button"
                              onClick={() => handleSelectArticle(art)}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg bg-emerald-50/70 hover:bg-emerald-100 text-[#007D3A] font-semibold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span>{art.title}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {msg.canSubmitQuestion && msg.originalQuery && (
                        <div className="pt-2 border-t border-slate-100">
                          {submittedQueries[msg.id] ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Demande enregistrée pour l’équipe
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => handleSaveQuestion(msg.originalQuery!, msg.id, msg.imageDataUrl)}
                              className="w-full py-1.5 px-3 rounded-lg bg-[#14202C] hover:bg-black text-white font-bold text-[11px] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {user
                                ? 'Cette réponse ne suffit pas ? Soumettre ma demande'
                                : 'Se connecter pour envoyer à l’équipe'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* Pending image preview */}
              {pendingImage && (
                <div className="px-3 py-2 bg-emerald-50/70 border-t border-emerald-200/70 flex items-center gap-2.5">
                  <img
                    src={pendingImage}
                    alt="Aperçu de la photo sélectionnée"
                    className="w-12 h-12 rounded-lg object-cover border border-emerald-300"
                  />
                  <span className="flex-1 text-[11px] font-semibold text-emerald-900">
                    Photo prête à envoyer
                  </span>
                  <button
                    type="button"
                    onClick={() => setPendingImage(null)}
                    aria-label="Retirer la photo"
                    className="p-1.5 rounded-full bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Input */}
              <form
                onSubmit={(e) => void handleSend(e)}
                className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleFileChange(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={compressing || submitting}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Joindre une photo"
                  title="Joindre une photo"
                  className="w-10 h-10 rounded-full bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-[#009E49] text-slate-600 hover:text-[#009E49] flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={pendingImage ? 'Ajouter un commentaire (facultatif)...' : 'Écrivez un message ou envoyez une photo...'}
                  aria-label="Votre question d'assistance"
                  className="flex-1 min-w-0 h-10 px-3.5 rounded-full bg-slate-100 border border-slate-200 text-xs text-[#14202C] placeholder:text-slate-400 focus:outline-none focus:border-[#009E49] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={compressing || submitting || (!input.trim() && !pendingImage)}
                  aria-label="Envoyer le message"
                  className="w-10 h-10 rounded-full bg-[#009E49] hover:bg-[#007D3A] disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70">
              {user ? (
                supportQuestions.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    Vous n’avez pas encore transmis de ticket à l’équipe. Envoyez une photo ou soumettez une question depuis l’onglet Discussion.
                  </p>
                ) : (
                  supportQuestions.map((q) => {
                    const thread = getSupportThreadMessages(q);
                    return (
                      <div key={q.id} className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              q.status === 'ouvert'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {q.status === 'ouvert' ? 'En attente' : 'Répondu'}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(q.updatedAtMs || q.createdAtMs).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {thread.map((m, idx) => (
                            <div
                              key={`${q.id}-h-${idx}`}
                              className={`rounded-xl px-2.5 py-2 space-y-1 ${
                                m.sender === 'client'
                                  ? 'bg-slate-100 text-[#14202C] ml-4'
                                  : 'bg-emerald-50 text-emerald-950 mr-4 border border-emerald-200/70'
                              }`}
                            >
                              <p className="text-[9px] font-bold opacity-70">
                                {m.sender === 'client' ? 'Vous' : 'Digital World BF'}
                              </p>
                              {m.imageDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => setLightboxSrc(m.imageDataUrl!)}
                                  className="block rounded-lg overflow-hidden cursor-pointer"
                                  aria-label="Agrandir la photo"
                                >
                                  <img
                                    src={m.imageDataUrl}
                                    alt="Photo de l'échange"
                                    className="max-h-32 w-auto object-cover rounded-lg"
                                  />
                                </button>
                              )}
                              <p className="whitespace-pre-wrap break-words leading-snug">{m.text}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-4 text-center space-y-2.5">
                  <p className="text-xs text-slate-600">
                    Connectez-vous pour retrouver l’historique de vos tickets et réponses sur tous vos appareils.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setChatOpen(false);
                      navigate('/signin');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#009E49] text-white text-xs font-bold cursor-pointer"
                  >
                    Se connecter
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label="Ouvrir le chat d'assistance Digital World BF"
          className="inline-flex items-center gap-2.5 p-3.5 sm:px-5 sm:py-3 rounded-full bg-[#009E49] hover:bg-[#007D3A] text-white font-display font-bold text-sm shadow-xl transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <MessageSquareText className="w-5 h-5" />
          <span className="hidden sm:inline">Chat d’assistance</span>
        </button>
      )}

      {/* Lightbox modal for viewing support photos */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Aperçu de la photo"
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              aria-label="Fermer l'aperçu"
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-[#14202C] shadow-lg flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxSrc}
              alt="Photo d'assistance agrandie"
              className="max-h-[85vh] max-w-full rounded-xl shadow-2xl object-contain bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};
