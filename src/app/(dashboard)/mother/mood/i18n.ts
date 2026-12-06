/* Mood tracker text. French and Pidgin should be reviewed by a native speaker. */

export interface MoodText {
  title: string;
  subtitle: string;
  question: string;
  thanks: string;
  thanksSub: string;
  lowDaysTitle: string;
  lowDaysBody: string;
  takeEpds: string;
  talkToCoach: string;
  rateAria: string; // use {label}
  labels: Record<number, string>;
  noteDefault: string;
  noteLow: string;
  noteOkay: string;
  noteGood: string;
  placeholderLow: string;
  placeholderGood: string;
  placeholderDefault: string;
  saveError: string;
  savedOffline: string;
  saving: string;
  submit: string;
  historyTitle: string;
  daysAgo30: string;
  today: string;
  recentTitle: string;
  tagsLow: string[];
  tagsOkay: string[];
  tagsGood: string[];
}

export const moodText: Record<"en" | "fr" | "pcm", MoodText> = {
  en: {
    title: "Mood Tracker",
    subtitle: "Check in daily to understand your emotional patterns over time.",
    question: "How are you feeling today?",
    thanks: "Thank you for checking in!",
    thanksSub: "Every check-in helps you understand your patterns.",
    lowDaysTitle: "We've noticed a few tender days in a row.",
    lowDaysBody: "Would it help to talk it through? You don't have to carry this on your own.",
    takeEpds: "Take the EPDS check",
    talkToCoach: "Talk to the AI Coach",
    rateAria: "Rate mood as {label}",
    labels: { 1: "Very low", 2: "Low", 3: "Okay", 4: "Good", 5: "Very good" },
    noteDefault: "Add a note (optional)",
    noteLow: "Want to share what's weighing on you?",
    noteOkay: "Anything on your mind today?",
    noteGood: "What's making today a good day?",
    placeholderLow: "I'm feeling this way because...",
    placeholderGood: "Today I'm thankful for...",
    placeholderDefault: "What's on your mind?",
    saveError: "We couldn't save your check-in just now. Please try again in a moment.",
    savedOffline: "You're offline, so we saved this on your phone. It will be sent when you reconnect.",
    saving: "Saving…",
    submit: "Submit Check-in",
    historyTitle: "30-Day Mood History",
    daysAgo30: "30 days ago",
    today: "Today",
    recentTitle: "Recent Entries",
    tagsLow: [
      "😴 Sleep deprivation",
      "😰 Overwhelmed",
      "😢 Crying a lot",
      "🫂 Feeling alone",
      "😤 Irritable",
      "🧠 Can't think straight",
      "💑 Partner issues",
      "🏠 Home stress",
    ],
    tagsOkay: [
      "😴 Tired but okay",
      "🫂 Could use company",
      "💪 Managing",
      "🌤️ Some good moments",
      "😐 Just getting through",
      "💑 Relationship stuff",
    ],
    tagsGood: [
      "😊 Baby smiled at me",
      "🙏 Feeling grateful",
      "😴 Good sleep last night",
      "💪 Feeling strong",
      "👭 Connected with someone",
      "☀️ Got outside today",
      "🎉 Small win today",
      "💕 Feeling loved",
    ],
  },
  fr: {
    title: "Suivi de l'humeur",
    subtitle: "Faites un point chaque jour pour mieux comprendre vos émotions au fil du temps.",
    question: "Comment vous sentez-vous aujourd'hui ?",
    thanks: "Merci d'avoir pris ce moment pour vous !",
    thanksSub: "Chaque point vous aide à mieux comprendre ce que vous vivez.",
    lowDaysTitle: "Nous avons remarqué plusieurs jours difficiles d'affilée.",
    lowDaysBody: "Est-ce que cela vous aiderait d'en parler ? Vous n'avez pas à porter cela seule.",
    takeEpds: "Faire le questionnaire EPDS",
    talkToCoach: "Parler au Coach IA",
    rateAria: "Noter mon humeur : {label}",
    labels: { 1: "Très bas", 2: "Bas", 3: "Ça va", 4: "Bien", 5: "Très bien" },
    noteDefault: "Ajouter une note (facultatif)",
    noteLow: "Voulez-vous partager ce qui vous pèse ?",
    noteOkay: "Quelque chose vous préoccupe aujourd'hui ?",
    noteGood: "Qu'est-ce qui rend cette journée belle ?",
    placeholderLow: "Je me sens comme ça parce que...",
    placeholderGood: "Aujourd'hui, je suis reconnaissante pour...",
    placeholderDefault: "À quoi pensez-vous ?",
    saveError: "Nous n'avons pas pu enregistrer votre point. Réessayez dans un instant, s'il vous plaît.",
    savedOffline:
      "Vous êtes hors ligne : nous l'avons enregistré sur votre téléphone. Il sera envoyé dès votre reconnexion.",
    saving: "Enregistrement…",
    submit: "Enregistrer",
    historyTitle: "Humeur des 30 derniers jours",
    daysAgo30: "Il y a 30 jours",
    today: "Aujourd'hui",
    recentTitle: "Entrées récentes",
    tagsLow: [
      "😴 Manque de sommeil",
      "😰 Débordée",
      "😢 Je pleure beaucoup",
      "🫂 Je me sens seule",
      "😤 Irritable",
      "🧠 Je n'arrive pas à réfléchir",
      "💑 Difficultés de couple",
      "🏠 Stress à la maison",
    ],
    tagsOkay: [
      "😴 Fatiguée mais ça va",
      "🫂 J'aurais besoin de compagnie",
      "💪 Je gère",
      "🌤️ Quelques bons moments",
      "😐 J'avance tant bien que mal",
      "💑 Questions de couple",
    ],
    tagsGood: [
      "😊 Bébé m'a souri",
      "🙏 Reconnaissante",
      "😴 Bien dormi cette nuit",
      "💪 Je me sens forte",
      "👭 J'ai échangé avec quelqu'un",
      "☀️ Je suis sortie aujourd'hui",
      "🎉 Une petite victoire",
      "💕 Je me sens aimée",
    ],
  },
  pcm: {
    title: "How I Dey",
    subtitle: "Check in every day so you go understand how your feelings dey move over time.",
    question: "How you dey feel today?",
    thanks: "Thank you for checking in!",
    thanksSub: "Every check-in dey help you understand yourself better.",
    lowDaysTitle: "We don see say some days don hard you one after the other.",
    lowDaysBody: "You wan talk about am? You no need carry this one alone.",
    takeEpds: "Do the EPDS check-up",
    talkToCoach: "Talk to the AI Coach",
    rateAria: "Choose say my mood na {label}",
    labels: { 1: "E bad well well", 2: "E no too good", 3: "I dey manage", 4: "I dey fine", 5: "I dey kampe" },
    noteDefault: "Write something (if you like)",
    noteLow: "You wan share wetin dey worry you?",
    noteOkay: "Anything dey your mind today?",
    noteGood: "Wetin make today sweet?",
    placeholderLow: "I dey feel like this because...",
    placeholderGood: "Today I dey thankful for...",
    placeholderDefault: "Wetin dey your mind?",
    saveError: "We no fit save your check-in now. Abeg try again small time.",
    savedOffline: "Network no dey, so we keep am for your phone. E go send when network come back.",
    saving: "E dey save…",
    submit: "Send my check-in",
    historyTitle: "How I Don Dey for 30 Days",
    daysAgo30: "30 days ago",
    today: "Today",
    recentTitle: "Recent check-ins",
    tagsLow: [
      "😴 I no dey sleep",
      "😰 E don too much for me",
      "😢 I dey cry well well",
      "🫂 I dey feel alone",
      "😤 I dey vex quick",
      "🧠 My head no dey clear",
      "💑 Wahala with my partner",
      "🏠 Wahala for house",
    ],
    tagsOkay: [
      "😴 I tire but I dey okay",
      "🫂 I need person near me",
      "💪 I dey manage",
      "🌤️ Some good moments",
      "😐 I just dey push am",
      "💑 Relationship matter",
    ],
    tagsGood: [
      "😊 My pikin smile for me",
      "🙏 I dey grateful",
      "😴 I sleep well last night",
      "💪 I dey feel strong",
      "👭 I yarn with somebody",
      "☀️ I go outside today",
      "🎉 Small win today",
      "💕 I dey feel love",
    ],
  },
};
