/* Text for the offline page and offline banner. French and Pidgin should be reviewed. */

export interface PwaText {
  offlineTitle: string;
  offlineBody: string;
  offlineEmergency: string;
  openCrisis: string;
  tryAgain: string;
  bannerOffline: string;
  bannerHelp: string;
}

export const pwaText: Record<"en" | "fr" | "pcm", PwaText> = {
  en: {
    offlineTitle: "You're offline",
    offlineBody:
      "Some parts of ThrivingMama need an internet connection. Your crisis support numbers are still available on this phone.",
    offlineEmergency: "If you or your baby are in danger, call your local emergency number now.",
    openCrisis: "Get help now",
    tryAgain: "Try again",
    bannerOffline: "You're offline. Some features won't work until you reconnect.",
    bannerHelp: "Get help now",
  },
  fr: {
    offlineTitle: "Vous êtes hors ligne",
    offlineBody:
      "Certaines parties de ThrivingMama ont besoin d'une connexion internet. Vos numéros d'aide restent disponibles sur ce téléphone.",
    offlineEmergency: "Si vous ou votre bébé êtes en danger, appelez maintenant le numéro d'urgence de votre pays.",
    openCrisis: "Obtenir de l'aide maintenant",
    tryAgain: "Réessayer",
    bannerOffline: "Vous êtes hors ligne. Certaines fonctions ne marcheront qu'après la reconnexion.",
    bannerHelp: "Obtenir de l'aide",
  },
  pcm: {
    offlineTitle: "Network no dey",
    offlineBody:
      "Some parts of ThrivingMama need internet. Your emergency help numbers still dey for this phone.",
    offlineEmergency: "If you or your pikin dey for danger, call the emergency number for your country now now.",
    openCrisis: "Get help now",
    tryAgain: "Try again",
    bannerOffline: "Network no dey. Some things no go work until network come back.",
    bannerHelp: "Get help now",
  },
};
