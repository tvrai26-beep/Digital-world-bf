import type { KbCategory } from '../types/senpremium';

export const DEFAULT_KB_ARTICLES: Array<{
  category: KbCategory;
  title: string;
  keywords: string;
  answer: string;
}> = [
  {
    category: 'paiement',
    title: 'Quels moyens de paiement acceptez-vous ?',
    keywords: 'payer paiement orange money moov wave burkina mobile money binance bybit usdt bep20 crypto moyen',
    answer:
      'Digital World BF accepte Orange Money, Moov Money, Wave, Binance Pay, Bybit Pay et USDT (réseau BEP20). Lors du passage en caisse, sélectionnez votre pays et votre moyen de paiement pour afficher les instructions exactes. Avant tout paiement en crypto, demandez-nous d’abord le prix exact en crypto afin que nous vous le communiquions avant votre transfert.',
  },
  {
    category: 'livraison',
    title: 'Comment fonctionne la livraison de ma commande ?',
    keywords: 'livraison delai recevoir code email compte validation temps',
    answer:
      'Après votre paiement, votre commande passe en statut « En attente de validation ». Dès que l’équipe Digital World BF vérifie la réception sur le compte Mobile Money, vous recevez une notification en temps réel sur le site, votre commande est traitée, puis votre produit (code ou accès) est livré simultanément dans votre espace client « Mon compte » et par e-mail.',
  },
  {
    category: 'commande',
    title: 'Quels pays sont couverts par Digital World BF ?',
    keywords: 'pays burkina cote ivoire senegal benin mali guinee conakry togo disponible',
    answer:
      'Digital World BF dessert actuellement 7 pays d’Afrique de l’Ouest : Burkina Faso, Côte d’Ivoire, Sénégal, Bénin, Mali, Guinée Conakry et Togo. Choisissez simplement votre pays lors de la création de votre commande.',
  },
  {
    category: 'compte',
    title: 'Dois-je créer un compte pour passer une commande ?',
    keywords: 'compte inscription connexion creer google obliger',
    answer:
      'Oui, la création d’un compte est obligatoire afin de sécuriser le suivi de vos commandes, recevoir vos notifications en temps réel et retrouver vos codes livrés à tout moment dans votre espace client.',
  },
  {
    category: 'activation',
    title: 'Comment activer mes abonnements et services digitaux ?',
    keywords: 'activer abonnement service digital iptv netflix spotify canva capcut vpn acces identifiants',
    answer:
      'Dès la validation de votre paiement Mobile Money, vous recevez vos accès, liens d’invitation ou identifiants dans votre espace « Mon compte » et par e-mail avec les étapes détaillées d’installation et de connexion.',
  },
  {
    category: 'commande',
    title: 'Mon paiement a été effectué mais le statut est encore « En attente »',
    keywords: 'attente validation paye reference non recu probleme',
    answer:
      'C’est tout à fait normal juste après votre transfert : nos opérateurs vérifient manuellement chaque transaction reçue avant de valider la commande. Assurez-vous d’avoir bien saisi votre numéro expéditeur et l’ID/référence de transaction exact. Une notification s’affichera automatiquement dès la validation.',
  },
  {
    category: 'general',
    title: 'Proposez-vous des abonnements TV & VOD (IPTV) ?',
    keywords: 'iptv chaines tv vod films series abonnement 35000 250000 smart tv',
    answer:
      'Oui ! Notre abonnement TV & VOD Premium (IPTV) donne accès à plus de 35 000 chaînes internationales et plus de 250 000 films et séries à la demande, compatible avec tous vos appareils, avec serveur stable et assistance 24h/24 et 7j/7. Formules disponibles : 1 mois (2 500 FCFA), 3 mois (6 500 FCFA), 6 mois (6 000 FCFA) et 12 mois (16 000 FCFA, contenu adulte en option).',
  },
  {
    category: 'activation',
    title: 'Différence entre Netflix Phone/PC et Netflix Smart TV',
    keywords: 'netflix smart tv phone pc ecran difference',
    answer:
      'L’offre Netflix 1 écran Phone/PC est dédiée aux téléphones, tablettes et ordinateurs. Si vous souhaitez regarder sur un téléviseur connecté (Smart TV, console ou box), sélectionnez l’option Smart TV ou le Pack Family 5 écrans.',
  },
];
