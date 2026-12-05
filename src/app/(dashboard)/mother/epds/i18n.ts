/*
 * EPDS page text in English, French and Pidgin.
 *
 * IMPORTANT: the 10 EPDS questions themselves are NOT here. They must match
 * a validated version word for word (see src/lib/mock-data/epds.ts).
 *  - French: waiting for the official validated text (Guedeney & Fermanian, 1998).
 *  - Pidgin: no validated version, so the questions stay in English.
 * French and Pidgin below should be reviewed by a native speaker.
 */

export interface EpdsText {
  title: string;
  resultsTitle: string;
  subtitle: string;
  questionOf: string; // use {n}
  instructions: string;
  questionsInEnglishNote: string | null;
  previous: string;
  submit: string;
  submitting: string;
  outOf30: string;
  low: { level: string; message: string };
  moderate: { level: string; message: string };
  high: { level: string; message: string };
  crisisIntroHigh: string;
  crisisIntroSelfHarm: string;
  talkToCoach: string;
  bookCounselor: string;
  keepGoing: string;
  continueDashboard: string;
  backToHistory: string;
  takeNew: string;
  scoreHistory: string;
  pastResults: string;
  loadingHistory: string;
  legendLow: string;
  legendModerate: string;
  legendHigh: string;
}

export const epdsText: Record<"en" | "fr" | "pcm", EpdsText> = {
  en: {
    title: "EPDS Screening",
    resultsTitle: "EPDS Results",
    subtitle: "Edinburgh Postnatal Depression Scale - track your mental health over time",
    questionOf: "Edinburgh Postnatal Depression Scale - Question {n} of 10",
    instructions:
      "Please choose the answer that comes closest to how you have felt in the past 7 days, not just how you feel today.",
    questionsInEnglishNote: null,
    previous: "Previous",
    submit: "Submit Screening",
    submitting: "Submitting...",
    outOf30: "out of 30",
    low: {
      level: "Low risk",
      message: "Your score suggests you are coping right now. You can check in again any time.",
    },
    moderate: {
      level: "Moderate risk",
      message:
        "Your score suggests you may benefit from speaking with a counselor. Consider booking a session.",
    },
    high: {
      level: "High risk",
      message: "Your score suggests you need support. Please speak with a counselor as soon as possible.",
    },
    crisisIntroHigh:
      "Your score indicates you need support right now. Please contact one of these services.",
    crisisIntroSelfHarm:
      "Your answers suggest you would benefit from additional support. Please reach out.",
    talkToCoach: "Talk to the AI Coach now",
    bookCounselor: "Book a Counselor Session",
    keepGoing: "Thank you for completing this check-in.",
    continueDashboard: "Continue to my dashboard",
    backToHistory: "Back to History",
    takeNew: "Take New Screening",
    scoreHistory: "Score History",
    pastResults: "Past Results",
    loadingHistory: "Loading your history...",
    legendLow: "Low risk (<10)",
    legendModerate: "Moderate (10-12)",
    legendHigh: "High risk (13+)",
  },
  fr: {
    title: "Questionnaire EPDS",
    resultsTitle: "Résultats EPDS",
    subtitle: "Échelle de dépression postnatale d'Édimbourg - suivez votre santé mentale dans le temps",
    questionOf: "Échelle de dépression postnatale d'Édimbourg - Question {n} sur 10",
    // Official instruction text of the validated French EPDS.
    instructions:
      "Nous aimerions savoir comment vous vous sentez. Cochez la réponse qui vous semble le mieux décrire comment vous vous êtes sentie durant la semaine (c'est-à-dire sur les 7 jours qui viennent de s'écouler) et pas seulement aujourd'hui.",
    // Only shown if the French questions are ever switched off.
    questionsInEnglishNote:
      "Les questions sont affichées en anglais pour le moment. La version française officielle et validée sera ajoutée bientôt.",
    previous: "Précédent",
    submit: "Envoyer le questionnaire",
    submitting: "Envoi...",
    outOf30: "sur 30",
    low: {
      level: "Risque faible",
      message: "Votre score suggère que vous faites face en ce moment. Vous pouvez refaire le point à tout moment.",
    },
    moderate: {
      level: "Risque modéré",
      message:
        "Votre score suggère qu'il pourrait vous être utile de parler à un conseiller. Pensez à réserver une séance.",
    },
    high: {
      level: "Risque élevé",
      message:
        "Votre score suggère que vous avez besoin de soutien. Parlez à un conseiller dès que possible, s'il vous plaît.",
    },
    crisisIntroHigh:
      "Votre score indique que vous avez besoin de soutien maintenant. Contactez l'un de ces services, s'il vous plaît.",
    crisisIntroSelfHarm:
      "Vos réponses suggèrent qu'un soutien supplémentaire vous ferait du bien. N'hésitez pas à demander de l'aide.",
    talkToCoach: "Parler au Coach IA maintenant",
    bookCounselor: "Réserver une séance avec un conseiller",
    keepGoing: "Merci d'avoir répondu à ce questionnaire.",
    continueDashboard: "Aller à mon tableau de bord",
    backToHistory: "Retour à l'historique",
    takeNew: "Faire un nouveau questionnaire",
    scoreHistory: "Historique des scores",
    pastResults: "Résultats précédents",
    loadingHistory: "Chargement de votre historique...",
    legendLow: "Risque faible (<10)",
    legendModerate: "Modéré (10-12)",
    legendHigh: "Risque élevé (13+)",
  },
  pcm: {
    title: "EPDS Check-up",
    resultsTitle: "EPDS Results",
    subtitle: "Edinburgh Postnatal Depression Scale - follow how your mind dey over time",
    questionOf: "Edinburgh Postnatal Depression Scale - Question {n} for 10",
    instructions:
      "Abeg choose the answer wey near how you don dey feel for the last 7 days, no be only how you feel today.",
    questionsInEnglishNote:
      "The questions dey for English because na the English version doctors don test and approve. The buttons and help dey for Pidgin.",
    previous: "Go back",
    submit: "Send am",
    submitting: "E dey send...",
    outOf30: "out of 30",
    low: {
      level: "Low risk",
      message: "Your score show say you dey manage for now. You fit check in again any time.",
    },
    moderate: {
      level: "Medium risk",
      message: "Your score show say e go good make you talk to counselor. Try book session.",
    },
    high: {
      level: "High risk",
      message: "Your score show say you need support. Abeg talk to counselor as quick as you fit.",
    },
    crisisIntroHigh: "Your score show say you need support right now. Abeg reach one of these people.",
    crisisIntroSelfHarm: "Your answers show say extra support go help you. Abeg reach out.",
    talkToCoach: "Talk to the AI Coach now",
    bookCounselor: "Book Counselor Session",
    keepGoing: "Thank you say you finish this check-up.",
    continueDashboard: "Go to my page",
    backToHistory: "Go back to history",
    takeNew: "Do new check-up",
    scoreHistory: "Score History",
    pastResults: "Old Results",
    loadingHistory: "Your history dey load...",
    legendLow: "Low risk (<10)",
    legendModerate: "Medium (10-12)",
    legendHigh: "High risk (13+)",
  },
};
