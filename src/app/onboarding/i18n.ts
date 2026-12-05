"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { Language } from "@/lib/i18n/translations";

/*
 * All onboarding text in English, French and Pidgin.
 * Steps read from here with `const t = useOnboardingText();`
 * French and Pidgin should be reviewed by a native speaker.
 */

interface AccordionText {
  title: string;
  content: string;
}

export interface OnboardingText {
  common: {
    back: string;
    backAria: string;
    continue: string;
    /** Use {n} and {total}. */
    stepOf: string;
  };
  step0: {
    title: string;
    body: string;
    safeSpace: string;
    mamaTitle: string;
    mamaDesc: string;
    supporterTitle: string;
    supporterDesc: string;
    illustrationAlt: string;
  };
  step1: {
    hearSharon: string;
    playing: string;
    playAria: string;
    pauseAria: string;
    title: string;
    subtitle: string;
    body: string;
    question: string;
    okayTitle: string;
    okayDesc: string;
    strugglingTitle: string;
    strugglingDesc: string;
    crisisTitle: string;
    crisisDesc: string;
  };
  step2: { title: string };
  step3: {
    stageQ: string;
    firstQ: string;
    firstYes: string;
    firstNo: string;
    challengesQ: string;
    selectAll: string;
    supportQ: string;
    countryQ: string;
    countryHelp: string;
  };
  babyStages: Record<string, string>;
  challenges: Record<string, string>;
  support: Record<string, string>;
  countries: Record<string, string>;
  step4: {
    title: string;
    subtitle: string;
    required: string;
    collect: AccordionText;
    whoSees: AccordionText;
    crisis: AccordionText;
    rights: AccordionText;
    consent: string;
    begin: string;
  };
  step5: { title: string; body: string; begin: string; later: string };
  step6: { title: string; body1: string; body2: string; enter: string };
}

const en: OnboardingText = {
  common: {
    back: "← Back",
    backAria: "Go back",
    continue: "Continue",
    stepOf: "Step {n} of {total}",
  },
  step0: {
    title: "Welcome to ThrivingMama",
    body: "You just did something brave. Whatever brought you here today, know that this is a place of warmth, understanding, and zero judgment.",
    safeSpace: "This is a safe space. Who brought you here today?",
    mamaTitle: "I'm a mama looking for support",
    mamaDesc: "Whether you're pregnant or postpartum, this space is yours.",
    supporterTitle: "I'm here to support someone I love",
    supporterDesc: "Resources for partners, family, and friends.",
    illustrationAlt: "Illustration of a Black mother gently embracing herself with compassion.",
  },
  step1: {
    hearSharon: "Hear from Sharon",
    playing: "Playing...",
    playAria: "Play Sharon's welcome message",
    pauseAria: "Pause Sharon's welcome message",
    title: "Welcome to ThrivingMama.",
    subtitle: "You've just taken the bravest step.",
    body: "We're here to walk with you — at 2am, in your language, without judgment.",
    question: "Before we begin — how are you feeling right now?",
    okayTitle: "I'm okay, just looking for support",
    okayDesc: "I want to explore what's available",
    strugglingTitle: "I'm struggling but managing",
    strugglingDesc: "Some days are harder than others",
    crisisTitle: "I'm really not okay right now",
    crisisDesc: "I need help today",
  },
  step2: { title: "Choose your language" },
  step3: {
    stageQ: "Where are you in your journey?",
    firstQ: "Is this your first baby?",
    firstYes: "Yes, my first",
    firstNo: "No, I've done this before",
    challengesQ: "What are you finding hardest right now?",
    selectAll: "Select all that apply",
    supportQ: "Who do you have around you right now?",
    countryQ: "Which country are you in?",
    countryHelp: "This helps us show you the right local support.",
  },
  babyStages: {
    pregnant: "I'm pregnant",
    "0-3m": "My baby is 0–3 months",
    "3-6m": "My baby is 3–6 months",
    "6-12m": "My baby is 6–12 months",
    "12m+": "My baby is 12 months or older",
  },
  challenges: {
    sleep: "Sleep deprivation",
    anxiety: "Anxiety or worry",
    loneliness: "Loneliness or isolation",
    relationship: "Relationship stress",
    breastfeeding: "Breastfeeding challenges",
    anger: "Anger or irritability",
    brainfog: "Brain fog or confusion",
    low_mood: "Feeling low or hopeless",
    financial: "Financial or housing stress",
    other: "Something else",
  },
  support: {
    partner: "A supportive partner or co-parent",
    family: "Family nearby who help",
    friends: "Friends I can talk to",
    mostly_alone: "Mostly on my own",
    complicated: "It's complicated",
  },
  countries: {
    CM: "Cameroon",
    NG: "Nigeria",
    GH: "Ghana",
    ZA: "South Africa",
    GB: "United Kingdom",
    FR: "France",
    XX: "Other",
  },
  step4: {
    title: "Your privacy matters deeply to us.",
    subtitle: "Tap each section to learn more. You must read the crisis section before continuing.",
    required: "Required",
    collect: {
      title: "What we collect",
      content:
        "Your profile details, mood check-ins, EPDS screening results, and conversations with your AI companion.",
    },
    whoSees: {
      title: "Who sees it",
      content:
        "Only you. Your conversations are completely private. Your counselor can only access your data if you book a session with them and give permission, or if a crisis is detected.",
    },
    crisis: {
      title: "What happens in a crisis",
      content:
        "If we ever detect that you may be in danger — through your messages or your EPDS score — we will immediately share relevant information with an on-call counselor and show you emergency contacts. This is the one time your privacy changes, and it exists only to keep you safe. You will always be told when this happens.",
    },
    rights: {
      title: "Your rights",
      content:
        "You can download your data, change your preferences, or delete your account at any time from Settings.",
    },
    consent: "I understand and I'm ready to begin",
    begin: "Let's begin",
  },
  step5: {
    title: "Your first act of self-care starts here.",
    body: "Before you meet your AI companion, we'd like to understand where you are today. This is a validated 10-question check-in used by maternal health professionals worldwide. It takes 2 minutes and helps us personalise your support from day one.",
    begin: "Begin my check-in",
    later: "I'll do this later",
  },
  step6: {
    title: "You're not alone anymore.",
    body1: "Your space is ready. We'll check in on you tomorrow — just a gentle hello, no pressure.",
    body2: "You don't have to do anything. We just want you to know we're here.",
    enter: "Enter ThrivingMama",
  },
};

const fr: OnboardingText = {
  common: {
    back: "← Retour",
    backAria: "Revenir en arrière",
    continue: "Continuer",
    stepOf: "Étape {n} sur {total}",
  },
  step0: {
    title: "Bienvenue sur ThrivingMama",
    body: "Vous venez de faire quelque chose de courageux. Quelle que soit la raison de votre venue aujourd'hui, sachez que vous êtes ici dans un lieu de chaleur, de compréhension et sans aucun jugement.",
    safeSpace: "Ceci est un espace sûr. Pour qui êtes-vous ici aujourd'hui ?",
    mamaTitle: "Je suis une maman qui cherche du soutien",
    mamaDesc: "Que vous soyez enceinte ou que vous ayez déjà accouché, cet espace est le vôtre.",
    supporterTitle: "Je suis là pour soutenir une personne que j'aime",
    supporterDesc: "Des ressources pour les partenaires, la famille et les amis.",
    illustrationAlt: "Illustration d'une mère noire qui s'enlace elle-même avec bienveillance.",
  },
  step1: {
    hearSharon: "Écouter Sharon",
    playing: "Lecture...",
    playAria: "Écouter le message de bienvenue de Sharon",
    pauseAria: "Mettre en pause le message de Sharon",
    title: "Bienvenue sur ThrivingMama.",
    subtitle: "Vous venez de faire le pas le plus courageux.",
    body: "Nous sommes là pour marcher avec vous — à 2 h du matin, dans votre langue, sans jugement.",
    question: "Avant de commencer, comment vous sentez-vous en ce moment ?",
    okayTitle: "Ça va, je cherche simplement du soutien",
    okayDesc: "Je veux découvrir ce qui est disponible",
    strugglingTitle: "J'ai du mal, mais je tiens le coup",
    strugglingDesc: "Certains jours sont plus difficiles que d'autres",
    crisisTitle: "Ça ne va vraiment pas en ce moment",
    crisisDesc: "J'ai besoin d'aide aujourd'hui",
  },
  step2: { title: "Choisissez votre langue" },
  step3: {
    stageQ: "Où en êtes-vous dans votre parcours ?",
    firstQ: "Est-ce votre premier bébé ?",
    firstYes: "Oui, mon premier",
    firstNo: "Non, je l'ai déjà vécu",
    challengesQ: "Qu'est-ce qui est le plus difficile pour vous en ce moment ?",
    selectAll: "Choisissez tout ce qui vous concerne",
    supportQ: "Qui avez-vous autour de vous en ce moment ?",
    countryQ: "Dans quel pays êtes-vous ?",
    countryHelp: "Cela nous aide à vous montrer le bon soutien près de chez vous.",
  },
  babyStages: {
    pregnant: "Je suis enceinte",
    "0-3m": "Mon bébé a 0 à 3 mois",
    "3-6m": "Mon bébé a 3 à 6 mois",
    "6-12m": "Mon bébé a 6 à 12 mois",
    "12m+": "Mon bébé a 12 mois ou plus",
  },
  challenges: {
    sleep: "Manque de sommeil",
    anxiety: "Anxiété ou inquiétude",
    loneliness: "Solitude ou isolement",
    relationship: "Tensions dans le couple",
    breastfeeding: "Difficultés d'allaitement",
    anger: "Colère ou irritabilité",
    brainfog: "Brouillard mental ou confusion",
    low_mood: "Tristesse ou perte d'espoir",
    financial: "Stress lié à l'argent ou au logement",
    other: "Autre chose",
  },
  support: {
    partner: "Un partenaire ou coparent qui me soutient",
    family: "De la famille proche qui m'aide",
    friends: "Des amis à qui je peux parler",
    mostly_alone: "Je suis surtout seule",
    complicated: "C'est compliqué",
  },
  countries: {
    CM: "Cameroun",
    NG: "Nigeria",
    GH: "Ghana",
    ZA: "Afrique du Sud",
    GB: "Royaume-Uni",
    FR: "France",
    XX: "Autre",
  },
  step4: {
    title: "Votre vie privée compte énormément pour nous.",
    subtitle:
      "Touchez chaque section pour en savoir plus. Vous devez lire la section sur les situations de crise avant de continuer.",
    required: "Obligatoire",
    collect: {
      title: "Ce que nous collectons",
      content:
        "Les informations de votre profil, vos bilans d'humeur, vos résultats au questionnaire EPDS et vos conversations avec votre compagnon IA.",
    },
    whoSees: {
      title: "Qui peut les voir",
      content:
        "Vous seule. Vos conversations sont entièrement privées. Un conseiller ne peut accéder à vos données que si vous réservez une séance avec lui et donnez votre accord, ou si une situation de crise est détectée.",
    },
    crisis: {
      title: "Ce qui se passe en cas de crise",
      content:
        "Si nous détectons un jour que vous êtes peut-être en danger — à travers vos messages ou votre score EPDS — nous partagerons immédiatement les informations utiles avec un conseiller de garde et nous vous montrerons des contacts d'urgence. C'est le seul moment où votre confidentialité change, et cela existe uniquement pour vous protéger. Vous en serez toujours informée.",
    },
    rights: {
      title: "Vos droits",
      content:
        "Vous pouvez télécharger vos données, modifier vos préférences ou supprimer votre compte à tout moment depuis les Paramètres.",
    },
    consent: "Je comprends et je suis prête à commencer",
    begin: "Commençons",
  },
  step5: {
    title: "Votre premier geste de soin pour vous-même commence ici.",
    body: "Avant de rencontrer votre compagnon IA, nous aimerions comprendre où vous en êtes aujourd'hui. C'est un questionnaire validé de 10 questions, utilisé par les professionnels de la santé maternelle dans le monde entier. Il prend 2 minutes et nous aide à adapter votre soutien dès le premier jour.",
    begin: "Commencer mon bilan",
    later: "Je le ferai plus tard",
  },
  step6: {
    title: "Vous n'êtes plus seule.",
    body1: "Votre espace est prêt. Nous prendrons de vos nouvelles demain — juste un petit bonjour, sans pression.",
    body2: "Vous n'avez rien à faire. Nous voulons simplement que vous sachiez que nous sommes là.",
    enter: "Entrer dans ThrivingMama",
  },
};

const pcm: OnboardingText = {
  common: {
    back: "← Go back",
    backAria: "Go back",
    continue: "Continue",
    stepOf: "Step {n} for {total}",
  },
  step0: {
    title: "Welcome to ThrivingMama",
    body: "You don do something wey get courage. Whatever bring you come here today, know say this na place of warmth and understanding, and nobody go judge you.",
    safeSpace: "This na safe place. Who you be today?",
    mamaTitle: "I be mama wey dey find support",
    mamaDesc: "Whether you dey carry belle or you don born, this place na your own.",
    supporterTitle: "I dey here to support person wey I love",
    supporterDesc: "Things wey go help partner, family and friends.",
    illustrationAlt: "Drawing of Black mama wey dey hug herself with love.",
  },
  step1: {
    hearSharon: "Hear from Sharon",
    playing: "E dey play...",
    playAria: "Play Sharon welcome message",
    pauseAria: "Pause Sharon welcome message",
    title: "Welcome to ThrivingMama.",
    subtitle: "You don take the step wey get courage pass.",
    body: "We dey here to waka with you — for 2am, for your own language, and nobody go judge you.",
    question: "Before we start, how you dey feel right now?",
    okayTitle: "I dey okay, I just dey find support",
    okayDesc: "I wan see wetin dey here",
    strugglingTitle: "E dey hard me, but I dey manage",
    strugglingDesc: "Some days hard pass others",
    crisisTitle: "I no dey okay at all right now",
    crisisDesc: "I need help today",
  },
  step2: { title: "Choose your language" },
  step3: {
    stageQ: "Where you dey for your journey?",
    firstQ: "Na your first pikin be this?",
    firstYes: "Yes, na my first",
    firstNo: "No, I don do am before",
    challengesQ: "Wetin dey hard you pass right now?",
    selectAll: "Choose all wey concern you",
    supportQ: "Who you get around you right now?",
    countryQ: "Which country you dey?",
    countryHelp: "E go help us show you the correct support for your area.",
  },
  babyStages: {
    pregnant: "I dey carry belle",
    "0-3m": "My pikin get 0–3 months",
    "3-6m": "My pikin get 3–6 months",
    "6-12m": "My pikin get 6–12 months",
    "12m+": "My pikin don reach 12 months or pass",
  },
  challenges: {
    sleep: "I no dey sleep well",
    anxiety: "Worry and fear",
    loneliness: "I dey feel alone",
    relationship: "Wahala for my relationship",
    breastfeeding: "Breastfeeding wahala",
    anger: "Vex or quick temper",
    brainfog: "My head no dey clear",
    low_mood: "I dey feel low or no hope",
    financial: "Money or house wahala",
    other: "Another thing",
  },
  support: {
    partner: "Partner wey dey support me",
    family: "Family wey dey near and dey help",
    friends: "Friends wey I fit talk to",
    mostly_alone: "Na mostly me alone",
    complicated: "E dey complicated",
  },
  countries: {
    CM: "Cameroon",
    NG: "Nigeria",
    GH: "Ghana",
    ZA: "South Africa",
    GB: "United Kingdom",
    FR: "France",
    XX: "Another country",
  },
  step4: {
    title: "Your privacy mean plenty to us.",
    subtitle: "Touch each part to learn more. You must read the crisis part before you continue.",
    required: "Must read",
    collect: {
      title: "Wetin we dey collect",
      content:
        "Your profile details, your how-I-dey-feel check-ins, your EPDS check-up results, and your talk with your AI companion.",
    },
    whoSees: {
      title: "Who fit see am",
      content:
        "Na only you. Your talk dey private well well. Counselor fit only see your information if you book session with am and you give permission, or if we see say crisis dey.",
    },
    crisis: {
      title: "Wetin go happen if crisis dey",
      content:
        "If we ever see say you fit dey for danger — from your messages or your EPDS score — we go quickly share the important information with counselor wey dey on duty, and we go show you emergency contacts. Na only this time your privacy go change, and e dey there only to keep you safe. We go always tell you when e happen.",
    },
    rights: {
      title: "Your rights",
      content:
        "You fit download your information, change your settings, or delete your account any time from Settings.",
    },
    consent: "I understand and I ready to start",
    begin: "Make we start",
  },
  step5: {
    title: "Your first step to take care of yourself start here.",
    body: "Before you meet your AI companion, we wan understand how you dey today. This na 10-question check-in wey maternal health professionals for the whole world dey use. E go take 2 minutes, and e go help us arrange your support from the first day.",
    begin: "Start my check-in",
    later: "I go do am later",
  },
  step6: {
    title: "You no dey alone again.",
    body1: "Your space don ready. We go check on you tomorrow — just small hello, no pressure.",
    body2: "You no need do anything. We just want make you know say we dey here.",
    enter: "Enter ThrivingMama",
  },
};

const onboardingText: Record<Language, OnboardingText> = { en, fr, pcm };

/** Onboarding text in the app's current language. */
export function useOnboardingText(): OnboardingText {
  const { language } = useLanguage();
  return onboardingText[language] ?? en;
}
