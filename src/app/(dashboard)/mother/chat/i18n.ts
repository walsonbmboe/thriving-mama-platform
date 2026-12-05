/* AI Coach page text. French and Pidgin should be reviewed by a native speaker. */

export interface ChatText {
  title: string;
  subtitle: string;
  newConversation: string;
  newConversationAria: string;
  coachName: string;
  placeholder: string;
  inputAria: string;
  sendAria: string;
  emptyState: string;
  aiBadge: string;
  aiDisclaimer: string;
}

export const chatText: Record<"en" | "fr" | "pcm", ChatText> = {
  en: {
    title: "AI Chat Coach",
    subtitle: "Your safe space to share, reflect, and find guidance. Available 24/7.",
    newConversation: "New Conversation",
    newConversationAria: "Start a new conversation",
    coachName: "ThrivingMama Coach",
    placeholder: "Type your message, in any language...",
    inputAria: "Chat message input",
    sendAria: "Send message",
    emptyState: "Hello Mama. How are you feeling today? You can write in any language you like.",
    aiBadge: "AI",
    aiDisclaimer:
      "You are talking to an AI, not a person. It is not a substitute for a doctor, counselor or emergency care.",
  },
  fr: {
    title: "Coach IA",
    subtitle: "Votre espace sûr pour partager, réfléchir et trouver des conseils. Disponible 24h/24.",
    newConversation: "Nouvelle conversation",
    newConversationAria: "Commencer une nouvelle conversation",
    coachName: "Coach ThrivingMama",
    placeholder: "Écrivez votre message, dans la langue de votre choix...",
    inputAria: "Zone de message",
    sendAria: "Envoyer le message",
    emptyState:
      "Bonjour Mama. Comment vous sentez-vous aujourd'hui ? Vous pouvez écrire dans la langue de votre choix.",
    aiBadge: "IA",
    aiDisclaimer:
      "Vous parlez à une intelligence artificielle, pas à une personne. Elle ne remplace pas un médecin, un conseiller ou les services d'urgence.",
  },
  pcm: {
    title: "AI Coach",
    subtitle: "Your safe space to yarn, think, and find road. E dey 24/7.",
    newConversation: "New Talk",
    newConversationAria: "Start new talk",
    coachName: "ThrivingMama Coach",
    placeholder: "Write your message, for any language...",
    inputAria: "Message box",
    sendAria: "Send message",
    emptyState: "How you dey, Mama? How body dey today? You fit write for any language wey you like.",
    aiBadge: "AI",
    aiDisclaimer:
      "Na AI you dey talk to, no be person. E no fit replace doctor, counselor or emergency help.",
  },
};
