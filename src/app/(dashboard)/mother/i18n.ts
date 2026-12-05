/* Mother dashboard home text. French and Pidgin should be reviewed by a native speaker. */

export interface DashboardText {
  moodEmpty: string;
  moodCheckIn: string;
  peersEmpty: string;
  peersJoin: string;
  peersConnected: string; // {n}
  peersSayHello: string;
  loading: string;
}

export const dashboardText: Record<"en" | "fr" | "pcm", DashboardText> = {
  en: {
    moodEmpty: "No check-ins this week yet. How are you feeling today?",
    moodCheckIn: "Check in now",
    peersEmpty: "Connect with mothers who understand what you are going through.",
    peersJoin: "Find peers",
    peersConnected: "{n} connection(s)",
    peersSayHello: "Say hello!",
    loading: "Loading...",
  },
  fr: {
    moodEmpty: "Pas encore de point cette semaine. Comment vous sentez-vous aujourd'hui ?",
    moodCheckIn: "Faire le point",
    peersEmpty: "Échangez avec des mères qui comprennent ce que vous vivez.",
    peersJoin: "Trouver des mamans",
    peersConnected: "{n} contact(s)",
    peersSayHello: "Dites bonjour !",
    loading: "Chargement...",
  },
  pcm: {
    moodEmpty: "You never check in this week. How you dey feel today?",
    moodCheckIn: "Check in now",
    peersEmpty: "Connect with mamas wey understand wetin you dey pass.",
    peersJoin: "Find Mamas",
    peersConnected: "{n} connection(s)",
    peersSayHello: "Say hello!",
    loading: "E dey load...",
  },
};
