// Bilingual translation dictionary — no React, importable from both
// client ("use client") and server modules.

export type Locale = "fr" | "en";
export const DEFAULT_LOCALE: Locale = "fr";
export const LOCALE_COOKIE = "atlas_locale";

export const dict = {
  fr: {
    // ── Nav / common ────────────────────────────────────────
    navFeatures: "Fonctionnalités",
    navPricing: "Tarifs",
    signIn: "Se connecter",
    signOut: "Se déconnecter",
    signUp: "S'inscrire",
    startFreeTrial: "Essai gratuit",
    settings: "Paramètres",
    backToDashboard: "Retour au tableau de bord",

    // ── Landing hero ────────────────────────────────────────
    heroBadge: "Nouveau : notifications WhatsApp automatiques",
    heroTitleLine1: "Cartes de fidélité digitales",
    heroTitleLine2: "pour votre commerce",
    heroSubtitle:
      "Oubliez les cartes de tampons papier. Ajoutez vos clients par téléphone, tamponnez leur carte en 3 secondes, et laissez WhatsApp faire le reste — automatiquement.",
    heroCtaTrial: "Essai gratuit →",
    heroCtaHow: "Voir comment ça marche",
    heroTagline:
      "Sans application · Fonctionne sur tout téléphone · Installation en 5 minutes",

    // ── Landing hero mockup ─────────────────────────────────
    mockupLoyaltyCard: "Carte de fidélité",
    mockupActive: "Actif",
    mockupCardHolder: "Titulaire",
    mockupStampsLabel: "tampons",
    mockupGoal: "Encore 3 — café offert ✦",

    // ── How it works ────────────────────────────────────────
    howTitle1: "Trois étapes.",
    howTitle2: "Aucune application.",
    step: "ÉTAPE",
    step1Title: "Le client donne son numéro",
    step1Desc:
      "Tapez son numéro de téléphone — le système le retrouve instantanément ou crée une nouvelle carte en un clic.",
    step2Title: "Vous tamponnez la carte",
    step2Desc:
      "Un clic sur le tableau de bord. La carte se met à jour instantanément — sans attente, sans papier, sans encre.",
    step3Title: "Le client reçoit un WhatsApp",
    step3Desc:
      "Un message automatique avec son compte de tampons — et une alerte de récompense dès que la carte est pleine.",

    // ── Features ────────────────────────────────────────────
    featuresTitle1: "Tout ce qu'il vous faut,",
    featuresTitle2: "rien de superflu",
    feat1Title: "Sans application",
    feat1Desc:
      "Fonctionne dans n'importe quel navigateur, sur téléphone ou ordinateur. Vos clients n'installent rien.",
    feat2Title: "WhatsApp intégré",
    feat2Desc:
      "Messages automatiques à l'inscription, à chaque tampon, et à chaque récompense obtenue.",
    feat3Title: "Récompenses personnalisées",
    feat3Desc:
      "Votre récompense, vos règles — définissez la description et le nombre de tampons requis.",
    feat4Title: "Mises à jour instantanées",
    feat4Desc:
      "Les cartes se mettent à jour dès que vous cliquez — sans rechargement, sans attente.",
    feat5Title: "Multi-commerces",
    feat5Desc:
      "Chaque commerce a son propre tableau de bord privé, ses clients, et son design de carte.",
    feat6Title: "Contrôle total des clients",
    feat6Desc:
      "Modifiez, corrigez ou supprimez n'importe quel client et ses tampons — vous gardez la main.",

    // ── Pricing ─────────────────────────────────────────────
    pricingTitle1: "Tarif simple.",
    pricingTitle2: "Un seul prix.",
    pricingPlan: "Formule Commerce",
    pricingFee: "frais d'installation unique",
    pricingF1: "Clients illimités",
    pricingF2: "Tampons illimités",
    pricingF3: "Notifications WhatsApp",
    pricingF4: "Marque personnalisée",
    pricingF5: "Accès à vie",
    pricingCta: "Commencer →",

    // ── Testimonial ─────────────────────────────────────────
    testimonialQuote:
      "« Mes habitués perdaient leur carte papier chaque semaine. Aujourd'hui leur carte est sur leur téléphone et les messages WhatsApp les font revenir. On donne trois fois plus de récompenses — et on vend beaucoup plus de café. »",
    testimonialRole: "Propriétaire de café, Casablanca",

    // ── Bottom CTA + footer ─────────────────────────────────
    ctaTitle: "Prêt à abandonner les cartes papier ?",
    ctaSubtitle:
      "Installez votre système de fidélité digital en moins de cinq minutes.",
    footerTagline: "— Fidélité digitale pour les commerces marocains",

    // ── Login page ──────────────────────────────────────────
    loginTitle: "Bon retour",
    loginSubtitle: "Portail commerçant",
    emailLabel: "Adresse email",
    emailPlaceholder: "vous@commerce.com",
    passwordLabel: "Mot de passe",
    loginPasswordPlaceholder: "Votre mot de passe",
    loginSubmit: "Se connecter →",
    loginBottomPrompt: "Nouveau sur Atlas Loyalty ?",
    loginBottomLink: "Créer un compte",
    loginErrInvalid: "Email ou mot de passe invalide.",
    loginErrSignupFailed:
      "Impossible de créer le compte. Essayez un autre email.",
    loginErrAuthCallback: "L'authentification a échoué. Veuillez réessayer.",
    loginErrNetwork:
      "Impossible de joindre le serveur d'authentification. Vérifiez votre connexion et réessayez.",
    loginErrGeneric: "Une erreur est survenue.",

    // ── Signup page ─────────────────────────────────────────
    signupTitle: "Créez votre compte",
    signupSubtitle: "Installez votre système de fidélité en 30 secondes.",
    businessNameLabel: "Nom du commerce",
    businessNamePlaceholder: "ex. Café Atlas",
    signupPasswordPlaceholder: "Au moins 8 caractères",
    signupSubmit: "Créer un compte →",
    signupBottomPrompt: "Vous avez déjà un compte ?",
    signupBottomLink: "Se connecter",

    // ── Dashboard ───────────────────────────────────────────
    statCustomers: "Clients total",
    statStampsToday: "Tampons aujourd'hui",
    statRewardsMonth: "Récompenses ce mois",
    dashCustomerPhone: "Numéro WhatsApp du client",
    dashNewCustomer: "Nouveau client",
    dashLookupLoading: "Recherche du client…",
    dashNotFoundFor: "Aucun client trouvé pour",
    dashAddThem: "Ajouter",
    dashStampsSuffix: "tampons",
    dashAddStamp: "Ajouter tampon",
    dashAddingStamp: "Ajout en cours…",
    dashProfileMissing:
      "Votre profil de commerce n'a pas encore été configuré.",

    // ── Customers table ─────────────────────────────────────
    tableCustomers: "Clients",
    tableSearch: "Rechercher nom ou téléphone…",
    tableEmpty: "Aucun client pour l'instant — ajoutez votre premier client ci-dessus.",
    tableNoMatch: "Aucun client ne correspond à votre recherche.",
    tableHeaderCustomer: "Client",
    tableHeaderStamps: "Tampons",
    tableHeaderStatus: "Statut",
    tableHeaderActions: "Actions",
    badgeRewardReady: "Récompense prête",
    badgeNew: "Nouveau",
    badgeActive: "Actif",
    tableStamp: "+ Tampon",
    tableBulkSelected: "sélectionné",
    tableBulkSelectedPlural: "sélectionnés",
    tableBulkDelete: "Supprimer la sélection",
    tableBulkClear: "Effacer",
    confirmDeleteOne: "Supprimer le client ?",
    confirmDeleteMany: "Supprimer les clients ?",
    confirmDelete: "Supprimer",
    confirmCancel: "Annuler",
    confirmDeleting: "Suppression…",

    // ── Modals ──────────────────────────────────────────────
    modalNewCustomer: "Nouveau client",
    modalEditCustomer: "Modifier le client",
    modalFullName: "Nom complet",
    modalFullNamePlaceholder: "Jane Smith",
    modalPhone: "Numéro de téléphone",
    modalStampsOnCard: "Tampons sur la carte actuelle",
    modalManualOverride: "Ajustement manuel — aucun message WhatsApp envoyé.",
    modalCancel: "Annuler",
    modalSaving: "Enregistrement…",
    modalAddCustomer: "Ajouter le client",
    modalSaveChanges: "Enregistrer les modifications",

    // ── Details panel ───────────────────────────────────────
    detailsTotalVisits: "Visites total",
    detailsCurrentCard: "Carte actuelle",
    detailsRewards: "Récompenses",
    detailsRewardsHistory: "Historique des récompenses",
    detailsNoRewards: "Aucune récompense obtenue pour l'instant.",
    detailsRewardEarned: "Récompense obtenue",
    detailsStampsHistory: "Historique des tampons",
    detailsNoStamps: "Aucun tampon pour l'instant.",
    detailsLoading: "Chargement de l'historique…",
    detailsStamp: "Tampon",

    // ── WaBadge ─────────────────────────────────────────────
    waBadgeSent: "Envoyé",

    // ── Settings ────────────────────────────────────────────
    settingsPageTitle: "Paramètres du commerce",
    settingsIntro:
      "Les modifications s'appliquent immédiatement sur votre tableau de bord et sur les cartes des clients.",
    settingsProfileTitle: "Profil du commerce",
    settingsProfileDesc:
      "Votre nom et logo, affichés sur votre tableau de bord et sur les cartes clients.",
    settingsLogoUrl: "URL du logo",
    settingsLogoHint: "Optionnel. Lien direct vers une image PNG ou JPG carrée.",
    settingsSaveProfile: "Enregistrer le profil",
    settingsCardTitle: "Carte de fidélité",
    settingsCardDesc:
      "Ce que vos clients gagnent et le nombre de tampons nécessaires.",
    settingsRewardDesc: "Description de la récompense",
    settingsRewardHint:
      'Affichée sur la carte, ex. "Un échantillon exclusif offert".',
    settingsStampsRequired: "Tampons requis",
    settingsStampsHint:
      "Nombre de tampons pour obtenir la récompense (3–30).",
    settingsSaveCard: "Enregistrer la carte",
    settingsCardPreview: "Aperçu de la carte",
    settingsPreviewHint:
      "Ajoutez votre premier client pour voir un aperçu en direct de sa carte.",
    settingsAccount: "Compte",
    settingsAccountDesc: "Vos identifiants de connexion.",
    settingsEmailLabel: "Email",
    settingsNewPassword: "Nouveau mot de passe",
    settingsConfirmPassword: "Confirmer le mot de passe",
    settingsRepeatPlaceholder: "Répéter le mot de passe",
    settingsUpdatePassword: "Mettre à jour le mot de passe",
    settingsDanger: "Zone dangereuse",
    settingsDangerDesc:
      "La suppression du compte retire votre commerce, tous les clients, tampons et récompenses. Action irréversible.",
    settingsDeleteAccount: "Supprimer le compte définitivement",
    settingsSaved: "Paramètres enregistrés ✓",
    settingsTypeToConfirm: "Tapez",
    settingsToConfirm: "pour confirmer",

    // ── Public card page ────────────────────────────────────
    cardHolder: "Titulaire",
    cardYourReward: "Votre récompense",
    cardComplete: "Carte complète !",
    cardRewardUnlocked: "✦ Récompense débloquée ! ✦",
    cardShowCard: "Présentez cette carte chez",
    cardToClaim: "pour recevoir",
    cardMore: "Encore",
    cardStampSingular: "tampon",
    cardStampPlural: "tampons",
    cardRewardSingular: "récompense obtenue",
    cardRewardPlural: "récompenses obtenues",
    cardNotFoundTitle: "Carte introuvable",
    cardNotFoundBody:
      "Ce lien de carte de fidélité est invalide ou expiré. Demandez un nouveau lien au commerce.",
    cardPoweredBy: "Propulsé par",
  },

  en: {
    navFeatures: "Features",
    navPricing: "Pricing",
    signIn: "Sign in",
    signOut: "Sign out",
    signUp: "Sign up",
    startFreeTrial: "Start free trial",
    settings: "Settings",
    backToDashboard: "Back to dashboard",

    heroBadge: "Now with automatic WhatsApp notifications",
    heroTitleLine1: "Digital loyalty cards",
    heroTitleLine2: "for your local business",
    heroSubtitle:
      "Replace paper stamp cards forever. Add customers by phone, stamp their card in 3 seconds, and let WhatsApp handle the rest — automatically.",
    heroCtaTrial: "Start free trial →",
    heroCtaHow: "See how it works",
    heroTagline:
      "No app required · Works on any phone · Setup in 5 minutes",

    mockupLoyaltyCard: "Loyalty card",
    mockupActive: "Active",
    mockupCardHolder: "Card holder",
    mockupStampsLabel: "stamps",
    mockupGoal: "3 to go — free coffee ✦",

    howTitle1: "Three steps.",
    howTitle2: "No app needed.",
    step: "STEP",
    step1Title: "Customer gives their number",
    step1Desc:
      "Type their phone number — the system finds them instantly or creates a new card in one click.",
    step2Title: "Staff stamps the card",
    step2Desc:
      "One tap on the dashboard. The card updates instantly — no waiting, no paper, no ink.",
    step3Title: "Customer gets a WhatsApp update",
    step3Desc:
      "An automatic message with their stamp count — and a reward alert the moment they complete the card.",

    featuresTitle1: "Everything you need,",
    featuresTitle2: "nothing you don't",
    feat1Title: "No app required",
    feat1Desc:
      "Works in any browser, on any phone or laptop. Your customers download nothing.",
    feat2Title: "WhatsApp built-in",
    feat2Desc:
      "Automatic messages at signup, on every stamp, and when a reward is earned.",
    feat3Title: "Custom rewards",
    feat3Desc:
      "Your reward, your rules — set the description and the number of stamps required.",
    feat4Title: "Instant updates",
    feat4Desc:
      "Cards update the moment you press stamp — no page reload, no lag.",
    feat5Title: "Multi-business ready",
    feat5Desc:
      "Every business gets its own private dashboard, customers, and card design.",
    feat6Title: "Full customer control",
    feat6Desc:
      "Edit, correct, or remove any customer and their stamps — you stay in charge.",

    pricingTitle1: "Simple pricing.",
    pricingTitle2: "One price.",
    pricingPlan: "Business plan",
    pricingFee: "one-time setup fee",
    pricingF1: "Unlimited customers",
    pricingF2: "Unlimited stamps",
    pricingF3: "WhatsApp notifications",
    pricingF4: "Custom branding",
    pricingF5: "Lifetime access",
    pricingCta: "Get started →",

    testimonialQuote:
      "“My regulars used to lose their paper cards every week. Now their card lives on their phone and the WhatsApp messages bring them back. We hand out three times more rewards — and sell far more coffee.”",
    testimonialRole: "Café owner, Casablanca",

    ctaTitle: "Ready to ditch the paper cards?",
    ctaSubtitle:
      "Set up your digital loyalty system in under five minutes.",
    footerTagline: "— Digital loyalty for Moroccan businesses",

    loginTitle: "Welcome back",
    loginSubtitle: "Business owner portal",
    emailLabel: "Email address",
    emailPlaceholder: "you@business.com",
    passwordLabel: "Password",
    loginPasswordPlaceholder: "Your password",
    loginSubmit: "Sign in →",
    loginBottomPrompt: "New to Atlas Loyalty?",
    loginBottomLink: "Create your account",
    loginErrInvalid: "Invalid email or password.",
    loginErrSignupFailed:
      "Could not create account. Try a different email.",
    loginErrAuthCallback: "Authentication failed. Please try again.",
    loginErrNetwork:
      "Could not reach the authentication server. Please check your connection and try again.",
    loginErrGeneric: "Something went wrong.",

    signupTitle: "Create your account",
    signupSubtitle: "Set up your loyalty card system in 30 seconds.",
    businessNameLabel: "Business name",
    businessNamePlaceholder: "e.g. Café Atlas",
    signupPasswordPlaceholder: "At least 8 characters",
    signupSubmit: "Create account →",
    signupBottomPrompt: "Already have an account?",
    signupBottomLink: "Sign in",

    statCustomers: "Total customers",
    statStampsToday: "Stamps today",
    statRewardsMonth: "Rewards this month",
    dashCustomerPhone: "Customer phone number",
    dashNewCustomer: "New customer",
    dashLookupLoading: "Looking up customer…",
    dashNotFoundFor: "No customer found for",
    dashAddThem: "Add them",
    dashStampsSuffix: "stamps",
    dashAddStamp: "Add stamp",
    dashAddingStamp: "Adding stamp…",
    dashProfileMissing: "Your business profile hasn't been set up yet.",

    tableCustomers: "Customers",
    tableSearch: "Search name or phone…",
    tableEmpty: "No customers yet — add your first one above.",
    tableNoMatch: "No customers match your search.",
    tableHeaderCustomer: "Customer",
    tableHeaderStamps: "Stamps",
    tableHeaderStatus: "Status",
    tableHeaderActions: "Actions",
    badgeRewardReady: "Reward ready",
    badgeNew: "New",
    badgeActive: "Active",
    tableStamp: "+ Stamp",
    tableBulkSelected: "selected",
    tableBulkSelectedPlural: "selected",
    tableBulkDelete: "Delete selected",
    tableBulkClear: "Clear",
    confirmDeleteOne: "Delete customer?",
    confirmDeleteMany: "Delete customers?",
    confirmDelete: "Delete",
    confirmCancel: "Cancel",
    confirmDeleting: "Deleting…",

    modalNewCustomer: "New customer",
    modalEditCustomer: "Edit customer",
    modalFullName: "Full name",
    modalFullNamePlaceholder: "Jane Smith",
    modalPhone: "Phone number",
    modalStampsOnCard: "Stamps on current card",
    modalManualOverride: "Manual override — no WhatsApp message is sent.",
    modalCancel: "Cancel",
    modalSaving: "Saving…",
    modalAddCustomer: "Add customer",
    modalSaveChanges: "Save changes",

    detailsTotalVisits: "Total visits",
    detailsCurrentCard: "Current card",
    detailsRewards: "Rewards",
    detailsRewardsHistory: "Rewards history",
    detailsNoRewards: "No rewards earned yet.",
    detailsRewardEarned: "Reward earned",
    detailsStampsHistory: "Stamp history",
    detailsNoStamps: "No stamps yet.",
    detailsLoading: "Loading history…",
    detailsStamp: "Stamp",

    waBadgeSent: "Sent",

    settingsPageTitle: "Business settings",
    settingsIntro:
      "Changes take effect immediately across your dashboard and customer cards.",
    settingsProfileTitle: "Business profile",
    settingsProfileDesc:
      "Your name and logo, shown on the dashboard and customer cards.",
    settingsLogoUrl: "Logo URL",
    settingsLogoHint: "Optional. Direct link to a square PNG or JPG.",
    settingsSaveProfile: "Save profile",
    settingsCardTitle: "Loyalty card",
    settingsCardDesc:
      "What customers earn and how many stamps it takes.",
    settingsRewardDesc: "Reward description",
    settingsRewardHint:
      'Shown on the card, e.g. "Un échantillon exclusif offert".',
    settingsStampsRequired: "Stamps required",
    settingsStampsHint:
      "Number of stamps needed to earn the reward (3–30).",
    settingsSaveCard: "Save card settings",
    settingsCardPreview: "Card preview",
    settingsPreviewHint:
      "Add your first customer to see a live preview of their card.",
    settingsAccount: "Account",
    settingsAccountDesc: "Your login credentials.",
    settingsEmailLabel: "Email",
    settingsNewPassword: "New password",
    settingsConfirmPassword: "Confirm password",
    settingsRepeatPlaceholder: "Repeat the password",
    settingsUpdatePassword: "Update password",
    settingsDanger: "Danger zone",
    settingsDangerDesc:
      "Deleting your account removes your business, all customers, stamps and rewards. This cannot be undone.",
    settingsDeleteAccount: "Delete account permanently",
    settingsSaved: "Settings saved ✓",
    settingsTypeToConfirm: "Type",
    settingsToConfirm: "to confirm",

    cardHolder: "Card holder",
    cardYourReward: "Your reward",
    cardComplete: "Card complete!",
    cardRewardUnlocked: "✦ Reward unlocked! ✦",
    cardShowCard: "Show this card at",
    cardToClaim: "to claim",
    cardMore: "",
    cardStampSingular: "more stamp to go",
    cardStampPlural: "more stamps to go",
    cardRewardSingular: "reward earned so far",
    cardRewardPlural: "rewards earned so far",
    cardNotFoundTitle: "Card not found",
    cardNotFoundBody:
      "This loyalty card link is invalid or no longer active. Ask the business for a fresh link.",
    cardPoweredBy: "Powered by",
  },
} as const;

// Key of the union of dict entries — both locales are required to
// keep the same shape (TS will complain if you add a key to one only).
export type TranslationKey = keyof (typeof dict)["fr"];

export function serverT(locale: Locale) {
  return (key: TranslationKey): string => dict[locale][key];
}
