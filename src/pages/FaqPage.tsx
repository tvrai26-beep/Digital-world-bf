import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, CreditCard, HelpCircle, MessageSquare, Search } from 'lucide-react';
import { FAQ_ITEMS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { applyPageSeo, clearDynamicJsonLd } from '../utils/seo';

const TOPICS = [
  {
    id: 'activation' as const,
    title: 'Guides d’activation des abonnements',
    desc: 'Trouvez les réponses à vos questions',
    icon: HelpCircle,
    color: 'text-[#14202C]',
  },
  {
    id: 'paiement' as const,
    title: 'Mon paiement Mobile Money',
    desc: 'Orange Money, Moov Money & Wave BF',
    icon: CreditCard,
    color: 'text-[#009E49]',
  },
  {
    id: 'commande' as const,
    title: 'Ma commande & Livraison',
    desc: 'Suivi de validation et réception',
    icon: MessageSquare,
    color: 'text-[#E31B23]',
  },
];

export const FaqPage: React.FC = () => {
  const { setChatOpen, kbArticles } = useStore();
  const [query, setQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<'all' | 'activation' | 'paiement' | 'commande'>('all');
  const [openId, setOpenId] = useState<string>('');

  // Combine admin-managed KB articles (when present) with baseline FAQ
  const combinedItems = useMemo(() => {
    const publishedKb = kbArticles
      .filter((a) => a.published)
      .map((a) => ({
        id: `kb-${a.id}`,
        topic: (a.category === 'paiement'
          ? 'paiement'
          : a.category === 'activation'
          ? 'activation'
          : 'commande') as 'activation' | 'paiement' | 'commande',
        topicLabel:
          a.category === 'paiement'
            ? 'Paiement Mobile Money'
            : a.category === 'activation'
            ? 'Guides d’activation'
            : 'Commandes & Livraison',
        question: a.title,
        answer: a.answer,
      }));
    return publishedKb.length > 0 ? publishedKb : FAQ_ITEMS;
  }, [kbArticles]);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return combinedItems.filter((item) => {
      if (selectedTopic !== 'all' && item.topic !== selectedTopic) return false;
      if (q && !`${item.question} ${item.answer} ${item.topicLabel}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [combinedItems, query, selectedTopic]);

  useEffect(() => {
    applyPageSeo({
      title: 'FAQ & Aide Mobile Money / Activation | Digital World BF',
      description:
        'Réponses sur le paiement Orange Money, Moov Money, Wave, crypto, l’activation de vos abonnements et la livraison sur Digital World BF.',
      path: '/faq',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: combinedItems.slice(0, 20).map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    });
    return () => {
      clearDynamicJsonLd();
    };
  }, [combinedItems]);

  return (
    <main className="bg-[#F8FBFF] min-h-screen pb-16">
      {/* Hero */}
      <section className="bg-gradient-to-b from-emerald-50 to-[#F8FBFF] py-14 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-2xl mx-auto space-y-4">
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#14202C]">
            Bonjour, quelle est votre requête ?
          </h1>
          <p className="text-sm text-slate-600">
            Consultez notre base de connaissances Digital World BF ou ouvrez le chat d’assistance.
          </p>

          <div className="max-w-lg mx-auto bg-white rounded-full shadow-md px-5 py-2 flex items-center gap-3 border border-slate-100">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Saisissez votre question"
              aria-label="Saisissez votre question"
              className="flex-1 min-w-0 text-sm text-[#14202C] placeholder:text-slate-400 focus:outline-none py-1.5"
            />
            <Search className="w-5 h-5 text-slate-500 shrink-0" />
          </div>
        </div>
      </section>

      {/* Sujets fréquents */}
      <section className="max-w-[980px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="text-center space-y-1.5">
          <h2 className="font-display font-extrabold text-2xl text-[#14202C]">Sujets fréquents</h2>
          <p className="text-sm text-slate-500">
            Sélectionnez l’un des sujets suivants pour trouver la réponse à votre question
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TOPICS.map((t) => {
            const Icon = t.icon;
            const active = selectedTopic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTopic((prev) => (prev === t.id ? 'all' : t.id))}
                className={`bg-white rounded-2xl p-7 border text-center space-y-2.5 transition-all cursor-pointer ${
                  active
                    ? 'border-[#009E49] ring-2 ring-[#009E49]/20 shadow-md'
                    : 'border-slate-100 shadow-xs hover:shadow-md'
                }`}
              >
                <Icon className={`w-10 h-10 mx-auto ${t.color}`} />
                <h3 className="font-display font-bold text-base text-[#14202C]">{t.title}</h3>
                <p className="text-xs text-slate-500">{t.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Foire aux questions Accordion */}
      <section className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-extrabold text-2xl text-[#14202C]">Foire aux questions</h2>
          {selectedTopic !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedTopic('all')}
              className="text-xs font-bold text-[#009E49] hover:underline cursor-pointer"
            >
              Afficher tous les sujets
            </button>
          )}
        </div>

        <div className="space-y-3">
          {filteredFaqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? '' : item.id)}
                  className="w-full px-4 sm:px-6 py-4 flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <span className="text-[11px] font-bold text-[#009E49] block">
                      {item.topicLabel}
                    </span>
                    <span className="font-display font-bold text-sm text-[#14202C]">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-50">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Chat Callout */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-100 shadow-xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#009E49] flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#14202C]">
                Vous n’avez pas trouvé votre réponse ?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Utilisez notre chat d’assistance relié à la base de connaissances Digital World BF.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="px-6 py-3 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-bold text-xs transition-colors shrink-0 cursor-pointer"
          >
            Ouvrir le chat d’assistance
          </button>
        </div>
      </section>
    </main>
  );
};
