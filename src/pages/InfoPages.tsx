import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const InfoPage: React.FC<{ page: 'refund' | 'cgu' | 'blog' }> = ({ page }) => {
  const { navigate } = useStore();

  return (
    <main className="bg-[#F8FBFF] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[860px] mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#009E49] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à l’accueil
        </button>

        {page === 'refund' && (
          <article className="bg-white rounded-3xl border border-slate-100 shadow-xs p-8 space-y-4">
            <h1 className="font-display font-black text-3xl text-[#14202C]">Politique de remboursement</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Chez Digital World BF, chaque commande est vérifiée avant livraison et garantie pendant toute la durée souscrite.
            </p>
            <h2 className="font-display font-bold text-lg text-[#14202C] pt-2">1. Produits digitaux &amp; accès numériques</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              En raison de la nature numérique de nos produits et abonnements (TV &amp; VOD, streaming, musique, logiciels, IA et VPN),
              un accès déjà livré et validé ne peut être repris, sauf défaut technique avéré. Dans ce cas,
              Digital World BF remplace ou rembourse le montant payé via Orange Money, Moov Money ou Wave Burkina.
            </p>
            <h2 className="font-display font-bold text-lg text-[#14202C] pt-2">2. Abonnements &amp; Marketplace</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              En cas d’interruption non résolue après signalement via le chat d’assistance de la plateforme,
              un remboursement au prorata des jours restants est effectué sur votre compte Mobile Money.
            </p>
          </article>
        )}

        {page === 'cgu' && (
          <article className="bg-white rounded-3xl border border-slate-100 shadow-xs p-8 space-y-4">
            <h1 className="font-display font-black text-3xl text-[#14202C]">Conditions d’utilisation</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Digital World BF est un service burkinabè et ouest-africain de vente de produits digitaux,
              abonnements et services divers en ligne (Burkina Faso, Côte d’Ivoire, Sénégal, Bénin, Mali, Guinée Conakry et Togo).
            </p>
            <h2 className="font-display font-bold text-lg text-[#14202C] pt-2">1. Services &amp; garantie</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Nous proposons des abonnements TV &amp; VOD (IPTV), streaming vidéo et musique, logiciels professionnels,
              outils d’intelligence artificielle, solutions de sécurité VPN et services divers en ligne. Chaque commande est suivie
              et assistée pendant toute la durée souscrite via notre chat d’assistance intégré.
            </p>
            <h2 className="font-display font-bold text-lg text-[#14202C] pt-2">2. Compte obligatoire &amp; Validation</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              La création d’un compte client est obligatoire pour passer commande. Chaque paiement Mobile Money
              (Orange Money Burkina, Moov Money Burkina, Wave Burkina) est vérifié manuellement avant l’envoi du produit sur le site et par e-mail.
            </p>
          </article>
        )}

        {page === 'blog' && (
          <div className="space-y-6">
            <h1 className="font-display font-black text-3xl text-[#14202C]">Blog &amp; Guides Digital World BF</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: 'Abonnement TV & VOD Premium (IPTV) : configurer vos 35 000+ chaînes sur tous vos écrans',
                  date: 'Décembre 2026',
                  excerpt:
                    'Smart TV, Android TV, TV Box, smartphone ou PC : suivez notre guide rapide pour profiter de vos chaînes et films dès la validation de votre paiement.',
                  ctaId: 'abonnement-iptv-premium',
                },
                {
                  title: 'Canva Pro sur votre propre e-mail : activer votre accès créatif en quelques minutes',
                  date: 'Novembre 2026',
                  excerpt:
                    'Débloquez les modèles premium, le détourage IA et le kit de marque sans carte bancaire internationale grâce au paiement Mobile Money.',
                  ctaId: '67f6839c1463eb30e53fa4bc',
                },
                {
                  title: 'CapCut Pro : exporter vos vidéos en 4K sans filigrane depuis l’Afrique de l’Ouest',
                  date: 'Novembre 2026',
                  excerpt:
                    'Sous-titres automatiques illimités, effets Pro et outils IA pour vos contenus au Burkina Faso, Côte d’Ivoire, Sénégal, Bénin, Mali, Guinée et Togo.',
                  ctaId: 'capcut-pro-1m',
                },
                {
                  title: 'Google Gemini AI Pro 12 mois : boostez votre productivité avec l’IA',
                  date: 'Octobre 2026',
                  excerpt:
                    'Accédez aux modèles avancés Gemini, à l’intégration Docs/Gmail et au stockage cloud pendant 12 mois complets.',
                  ctaId: '69a753311965fe86626520a7',
                },
              ].map((post) => (
                <article
                  key={post.title}
                  className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#009E49]">{post.date}</span>
                    <h2 className="font-display font-bold text-lg text-[#14202C] leading-snug">{post.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/subscription/${post.ctaId}`)}
                    className="text-left text-xs font-bold text-[#E31B23] hover:underline cursor-pointer"
                  >
                    Voir l’offre associée →
                  </button>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
