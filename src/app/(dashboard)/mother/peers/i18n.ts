/*
 * Peer Connections page text. Placeholders like {name} are filled in by the page.
 * French and Pidgin should be reviewed by a native speaker.
 */

type ReasonId = "harassment" | "inappropriate" | "spam" | "contact_sharing" | "safety_concern" | "other";

export interface PeersText {
  stages: Record<string, string>;
  languages: Record<string, string>;
  challenges: Record<string, string>;
  countries: Record<string, string>;
  reasons: Record<ReasonId, string>;
  guidelines: string[];

  title: string;
  subtitle: string;
  loading: string;
  tryAgain: string;
  genericError: string;

  illustrationAlt: string;
  joinTitle: string;
  joinBody: string;
  guidelinesTitle: string;
  aboutMe: string;
  optional: string;
  aboutPlaceholder: string;
  noContactHint: string;
  finishOnboarding: string;
  joinButton: string;

  demoBanner: string;
  demoNotice: string;
  dismiss: string;

  myConnections: string; // {n}
  newBadge: string; // {n}
  findPeers: string;
  editProfile: string;
  pause: string;

  noMatches: string;
  match: string;
  connect: string;
  viewProfile: string;

  requestsForYou: string;
  wantsToConnect: string;
  accept: string;
  decline: string;
  messages: string;
  noConversations: string;
  sayHello: string;
  waitingForReply: string;
  cancel: string;

  chooseConversation: string;
  report: string;
  block: string;
  end: string;
  connectedSayHello: string; // {name}
  typeMessage: string;
  messageAria: string;
  send: string;
  safetyNote: string;
  crisisSupport: string;

  closeProfile: string;
  youBoth: string;
  speaks: string; // {lang}
  livesIn: string; // {country}
  goingThrough: string;
  waitingHerReply: string;
  openConversation: string;

  myProfile: string;
  photoOptional: string;
  photoNote: string;
  changePhoto: string;
  addPhoto: string;
  remove: string;
  avatar: string;
  chooseAvatar: string;
  initials: string;
  aboutMeHelp: string;
  save: string;

  reportTitle: string; // {name}
  reportPrivate: string; // {name}
  reason: string;
  reportPlaceholder: string;
  alsoBlock: string; // {name}
  sendReport: string;

  requestSent: string; // {name}
  nowConnected: string; // {name}
  cancelRequestQ: string; // {name}
  endQ: string; // {name}
  blockQ: string; // {name}
  blocked: string; // {name}
  contactBlocked: string;
  notSent: string;
  reportThanks: string;
  pauseQ: string;
  removePhotoQ: string;
  profileUpdated: string;
}

const COUNTRY_CODES_EN = {
  CM: "Cameroon",
  NG: "Nigeria",
  GH: "Ghana",
  ZA: "South Africa",
  GB: "United Kingdom",
  FR: "France",
  XX: "",
};

export const peersText: Record<"en" | "fr" | "pcm", PeersText> = {
  en: {
    stages: {
      pregnant: "Pregnant",
      "0-3m": "Baby 0-3 months",
      "3-6m": "Baby 3-6 months",
      "6-12m": "Baby 6-12 months",
      "12m+": "Baby 12+ months",
    },
    languages: { en: "English", fr: "French", pcm: "Pidgin" },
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
    countries: COUNTRY_CODES_EN,
    reasons: {
      harassment: "Harassment or bullying",
      inappropriate: "Inappropriate or offensive messages",
      spam: "Spam or selling something",
      contact_sharing: "Asking for or sharing contact details",
      safety_concern: "I'm worried about her safety",
      other: "Something else",
    },
    guidelines: [
      "Be kind and respectful. Every mother's journey is different.",
      "Share experiences, not medical advice. For health questions, speak to a doctor or counselor.",
      "Keep conversations here. Don't share phone numbers, emails, social media or home addresses.",
      "Keep what other mothers tell you private.",
      "If someone is in danger, encourage them to use Crisis Support or call emergency services.",
      "Use Block or Report if anyone makes you feel uncomfortable or unsafe.",
    ],
    title: "Peer Connections",
    subtitle: "Connect with mothers who understand your journey. You are not alone.",
    loading: "Loading peer support...",
    tryAgain: "Try again",
    genericError: "Something went wrong. Please try again.",
    illustrationAlt: "Illustration of three mothers sharing a supportive conversation.",
    joinTitle: "Join peer support",
    joinBody:
      "We'll match you with mothers at a similar stage, who speak your language, and who face similar challenges. Other mothers will only see your first name and last initial, your baby's stage, your language and your challenges. They will never see your email or phone number.",
    guidelinesTitle: "Community guidelines",
    aboutMe: "About me",
    optional: "(optional)",
    aboutPlaceholder: "e.g. First-time mum, finding the nights hard.",
    noContactHint: "Please don't include phone numbers, emails or social media.",
    finishOnboarding: "Finish onboarding",
    joinButton: "I agree, join peer support",
    demoBanner: "Demo mode: showing sample data because the peer service isn't running locally.",
    demoNotice: "Demo mode: this isn't saved. Run `netlify dev` to use the real peer service.",
    dismiss: "Dismiss message",
    myConnections: "My Connections ({n})",
    newBadge: "{n} new",
    findPeers: "Find Peers",
    editProfile: "Edit my profile",
    pause: "Pause peer support",
    noMatches: "No new matches right now. More mothers are joining every day, so please check back soon.",
    match: "Match:",
    connect: "Connect",
    viewProfile: "View profile",
    requestsForYou: "Requests for you",
    wantsToConnect: "wants to connect",
    accept: "Accept",
    decline: "Decline",
    messages: "Messages",
    noConversations: "No conversations yet.",
    sayHello: "Say hello!",
    waitingForReply: "Waiting for reply",
    cancel: "Cancel",
    chooseConversation: "Choose a conversation to start chatting.",
    report: "Report",
    block: "Block",
    end: "End",
    connectedSayHello: "You're connected! Say hello to {name}.",
    typeMessage: "Type a message...",
    messageAria: "Peer message input",
    send: "Send",
    safetyNote: "For your safety, please don't share phone numbers, emails or social media. If you feel unsafe, visit",
    crisisSupport: "Crisis Support",
    closeProfile: "Close profile",
    youBoth: "You both",
    speaks: "Speak {lang}",
    livesIn: "Live in {country}",
    goingThrough: "What she's going through",
    waitingHerReply: "Waiting for her reply.",
    openConversation: "Open conversation",
    myProfile: "My profile",
    photoOptional: "Photo (optional)",
    photoNote: "Only mothers you're connected with can see your photo. Everyone else sees your avatar.",
    changePhoto: "Change photo",
    addPhoto: "Add photo",
    remove: "Remove",
    avatar: "Avatar",
    chooseAvatar: "Choose an avatar",
    initials: "Initials",
    aboutMeHelp:
      "A sentence or two that helps other mothers get to know you. Your baby's stage, language, country and challenges come from your onboarding answers.",
    save: "Save",
    reportTitle: "Report {name}",
    reportPrivate: "Your report is private. {name} won't know who reported her.",
    reason: "Reason",
    reportPlaceholder: "Anything else you'd like us to know? (optional)",
    alsoBlock: "Also block {name}",
    sendReport: "Send report",
    requestSent: "Request sent to {name}. You can chat once she accepts.",
    nowConnected: "You're now connected with {name}.",
    cancelRequestQ: "Cancel your request to {name}?",
    endQ: "End your connection with {name}? You won't be able to message each other.",
    blockQ: "Block {name}? You won't see each other in matches and can't message each other. She won't be told.",
    blocked: "{name} has been blocked.",
    contactBlocked:
      "For everyone's safety, please don't share phone numbers, emails, social media, links or other apps here. Keep conversations inside ThrivingMama.",
    notSent: "This message could not be sent.",
    reportThanks: "Thank you for telling us. Our team will review this report.",
    pauseQ: "Pause peer support? You'll be hidden from new matches. You can join again at any time.",
    removePhotoQ: "Remove your photo?",
    profileUpdated: "Your profile has been updated.",
  },
  fr: {
    stages: {
      pregnant: "Enceinte",
      "0-3m": "Bébé de 0 à 3 mois",
      "3-6m": "Bébé de 3 à 6 mois",
      "6-12m": "Bébé de 6 à 12 mois",
      "12m+": "Bébé de 12 mois et plus",
    },
    languages: { en: "Anglais", fr: "Français", pcm: "Pidgin" },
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
    countries: {
      CM: "Cameroun",
      NG: "Nigeria",
      GH: "Ghana",
      ZA: "Afrique du Sud",
      GB: "Royaume-Uni",
      FR: "France",
      XX: "",
    },
    reasons: {
      harassment: "Harcèlement ou intimidation",
      inappropriate: "Messages inappropriés ou blessants",
      spam: "Spam ou vente de quelque chose",
      contact_sharing: "Demande ou partage de coordonnées",
      safety_concern: "Je m'inquiète pour sa sécurité",
      other: "Autre chose",
    },
    guidelines: [
      "Soyez bienveillante et respectueuse. Le parcours de chaque mère est différent.",
      "Partagez vos expériences, pas des conseils médicaux. Pour les questions de santé, parlez à un médecin ou à un conseiller.",
      "Gardez les échanges ici. Ne partagez pas de numéro de téléphone, d'e-mail, de réseaux sociaux ou d'adresse.",
      "Gardez pour vous ce que les autres mères vous confient.",
      "Si quelqu'un est en danger, encouragez-la à utiliser le Soutien de crise ou à appeler les urgences.",
      "Utilisez Bloquer ou Signaler si quelqu'un vous met mal à l'aise ou en insécurité.",
    ],
    title: "Entre mamans",
    subtitle: "Échangez avec des mères qui comprennent ce que vous vivez. Vous n'êtes pas seule.",
    loading: "Chargement du soutien entre mamans...",
    tryAgain: "Réessayer",
    genericError: "Un problème est survenu. Veuillez réessayer.",
    illustrationAlt: "Illustration de trois mères en pleine conversation bienveillante.",
    joinTitle: "Rejoindre le soutien entre mamans",
    joinBody:
      "Nous vous mettrons en relation avec des mères à une étape proche de la vôtre, qui parlent votre langue et vivent des difficultés semblables. Les autres mères verront seulement votre prénom et l'initiale de votre nom, l'âge de votre bébé, votre langue et vos difficultés. Elles ne verront jamais votre e-mail ni votre numéro de téléphone.",
    guidelinesTitle: "Règles de la communauté",
    aboutMe: "À propos de moi",
    optional: "(facultatif)",
    aboutPlaceholder: "ex. : Première maternité, les nuits sont difficiles.",
    noContactHint: "N'indiquez pas de numéro de téléphone, d'e-mail ni de réseaux sociaux.",
    finishOnboarding: "Terminer la configuration",
    joinButton: "J'accepte, je rejoins",
    demoBanner: "Mode démo : données d'exemple, car le service n'est pas lancé en local.",
    demoNotice: "Mode démo : rien n'est enregistré. Lancez `netlify dev` pour utiliser le vrai service.",
    dismiss: "Fermer le message",
    myConnections: "Mes contacts ({n})",
    newBadge: "{n} nouvelle(s)",
    findPeers: "Trouver des mamans",
    editProfile: "Modifier mon profil",
    pause: "Mettre en pause",
    noMatches:
      "Pas de nouvelle mise en relation pour le moment. De nouvelles mères nous rejoignent chaque jour, revenez bientôt.",
    match: "Affinité :",
    connect: "Se connecter",
    viewProfile: "Voir le profil",
    requestsForYou: "Demandes reçues",
    wantsToConnect: "souhaite échanger avec vous",
    accept: "Accepter",
    decline: "Refuser",
    messages: "Messages",
    noConversations: "Pas encore de conversation.",
    sayHello: "Dites bonjour !",
    waitingForReply: "En attente de réponse",
    cancel: "Annuler",
    chooseConversation: "Choisissez une conversation pour commencer.",
    report: "Signaler",
    block: "Bloquer",
    end: "Terminer",
    connectedSayHello: "Vous êtes en contact ! Dites bonjour à {name}.",
    typeMessage: "Écrivez un message...",
    messageAria: "Zone de message",
    send: "Envoyer",
    safetyNote:
      "Pour votre sécurité, ne partagez pas de numéro de téléphone, d'e-mail ni de réseaux sociaux. Si vous ne vous sentez pas en sécurité, allez sur",
    crisisSupport: "Soutien de crise",
    closeProfile: "Fermer le profil",
    youBoth: "Vous avez en commun",
    speaks: "Vous parlez {lang}",
    livesIn: "Vous vivez au/en {country}",
    goingThrough: "Ce qu'elle traverse",
    waitingHerReply: "En attente de sa réponse.",
    openConversation: "Ouvrir la conversation",
    myProfile: "Mon profil",
    photoOptional: "Photo (facultatif)",
    photoNote:
      "Seules les mères avec qui vous êtes en contact peuvent voir votre photo. Les autres voient votre avatar.",
    changePhoto: "Changer de photo",
    addPhoto: "Ajouter une photo",
    remove: "Supprimer",
    avatar: "Avatar",
    chooseAvatar: "Choisir un avatar",
    initials: "Initiales",
    aboutMeHelp:
      "Une phrase ou deux pour aider les autres mères à vous connaître. L'âge de votre bébé, votre langue, votre pays et vos difficultés viennent de vos réponses lors de la configuration.",
    save: "Enregistrer",
    reportTitle: "Signaler {name}",
    reportPrivate: "Votre signalement est confidentiel. {name} ne saura pas qui l'a signalée.",
    reason: "Motif",
    reportPlaceholder: "Autre chose à nous dire ? (facultatif)",
    alsoBlock: "Bloquer aussi {name}",
    sendReport: "Envoyer le signalement",
    requestSent: "Demande envoyée à {name}. Vous pourrez échanger dès qu'elle aura accepté.",
    nowConnected: "Vous êtes maintenant en contact avec {name}.",
    cancelRequestQ: "Annuler votre demande à {name} ?",
    endQ: "Mettre fin à votre contact avec {name} ? Vous ne pourrez plus vous écrire.",
    blockQ:
      "Bloquer {name} ? Vous ne vous verrez plus dans les mises en relation et ne pourrez plus vous écrire. Elle n'en sera pas informée.",
    blocked: "{name} a été bloquée.",
    contactBlocked:
      "Pour la sécurité de toutes, ne partagez pas de numéro de téléphone, d'e-mail, de réseaux sociaux, de liens ou d'autres applications ici. Gardez les échanges dans ThrivingMama.",
    notSent: "Ce message n'a pas pu être envoyé.",
    reportThanks: "Merci de nous avoir prévenus. Notre équipe va examiner ce signalement.",
    pauseQ:
      "Mettre le soutien entre mamans en pause ? Vous n'apparaîtrez plus dans les nouvelles mises en relation. Vous pourrez revenir à tout moment.",
    removePhotoQ: "Supprimer votre photo ?",
    profileUpdated: "Votre profil a été mis à jour.",
  },
  pcm: {
    stages: {
      pregnant: "Dey carry belle",
      "0-3m": "Pikin 0-3 months",
      "3-6m": "Pikin 3-6 months",
      "6-12m": "Pikin 6-12 months",
      "12m+": "Pikin 12+ months",
    },
    languages: { en: "English", fr: "French", pcm: "Pidgin" },
    challenges: {
      sleep: "I no dey sleep well",
      anxiety: "Worry and fear",
      loneliness: "I dey feel alone",
      relationship: "Wahala for relationship",
      breastfeeding: "Breastfeeding wahala",
      anger: "Vex or quick temper",
      brainfog: "Head no dey clear",
      low_mood: "I dey feel low or no hope",
      financial: "Money or house wahala",
      other: "Another thing",
    },
    countries: COUNTRY_CODES_EN,
    reasons: {
      harassment: "She dey harass or bully me",
      inappropriate: "Bad or rude messages",
      spam: "Spam or she dey sell something",
      contact_sharing: "She dey ask for or share contact",
      safety_concern: "I dey worry about her safety",
      other: "Another thing",
    },
    guidelines: [
      "Be kind and show respect. Every mama journey different.",
      "Share wetin you don pass through, no be doctor advice. For health matter, talk to doctor or counselor.",
      "Make una talk for here. No share phone number, email, social media or house address.",
      "Keep wetin other mamas tell you for yourself.",
      "If person dey for danger, tell am make e use Emergency Help or call emergency.",
      "Use Block or Report if anybody make you no feel safe.",
    ],
    title: "My People",
    subtitle: "Connect with mamas wey understand wetin you dey pass. You no dey alone.",
    loading: "E dey load...",
    tryAgain: "Try again",
    genericError: "Something no work. Abeg try again.",
    illustrationAlt: "Drawing of three mamas wey dey yarn and support each other.",
    joinTitle: "Join mama support",
    joinBody:
      "We go connect you with mamas wey dey the same stage, wey dey speak your language, and wey get the same wahala. Other mamas go only see your first name and first letter of your surname, your pikin stage, your language and your challenges. Dem no go ever see your email or phone number.",
    guidelinesTitle: "Community rules",
    aboutMe: "About me",
    optional: "(if you like)",
    aboutPlaceholder: "e.g. Na my first pikin, night dey hard me.",
    noContactHint: "Abeg no put phone number, email or social media.",
    finishOnboarding: "Finish your setup",
    joinButton: "I agree, make I join",
    demoBanner: "Demo mode: na sample data because the peer service no dey run for here.",
    demoNotice: "Demo mode: e no go save. Run `netlify dev` to use the real service.",
    dismiss: "Close message",
    myConnections: "My People ({n})",
    newBadge: "{n} new",
    findPeers: "Find Mamas",
    editProfile: "Change my profile",
    pause: "Pause am",
    noMatches: "No new mama for now. More mamas dey join every day, abeg check back soon.",
    match: "Match:",
    connect: "Connect",
    viewProfile: "See profile",
    requestsForYou: "Requests for you",
    wantsToConnect: "wan connect with you",
    accept: "Accept",
    decline: "No",
    messages: "Messages",
    noConversations: "No talk yet.",
    sayHello: "Say hello!",
    waitingForReply: "Waiting for answer",
    cancel: "Cancel",
    chooseConversation: "Choose one talk to start.",
    report: "Report",
    block: "Block",
    end: "End",
    connectedSayHello: "Una don connect! Say hello to {name}.",
    typeMessage: "Write message...",
    messageAria: "Message box",
    send: "Send",
    safetyNote:
      "For your safety, abeg no share phone number, email or social media. If you no feel safe, go",
    crisisSupport: "Emergency Help",
    closeProfile: "Close profile",
    youBoth: "Una two",
    speaks: "Dey speak {lang}",
    livesIn: "Dey live for {country}",
    goingThrough: "Wetin she dey pass through",
    waitingHerReply: "We dey wait for her answer.",
    openConversation: "Open the talk",
    myProfile: "My profile",
    photoOptional: "Photo (if you like)",
    photoNote: "Na only mamas wey you don connect with fit see your photo. Others go see your avatar.",
    changePhoto: "Change photo",
    addPhoto: "Add photo",
    remove: "Remove",
    avatar: "Avatar",
    chooseAvatar: "Choose avatar",
    initials: "Initials",
    aboutMeHelp:
      "One or two sentences wey go help other mamas know you. Your pikin stage, language, country and challenges na from your setup answers.",
    save: "Save",
    reportTitle: "Report {name}",
    reportPrivate: "Your report dey private. {name} no go know who report am.",
    reason: "Reason",
    reportPlaceholder: "Anything else you wan tell us? (if you like)",
    alsoBlock: "Block {name} too",
    sendReport: "Send report",
    requestSent: "Request don go to {name}. Una fit talk once she accept.",
    nowConnected: "You don connect with {name}.",
    cancelRequestQ: "Cancel your request to {name}?",
    endQ: "End your connection with {name}? Una no go fit send message again.",
    blockQ: "Block {name}? Una no go see each other again and una no go fit send message. Nobody go tell am.",
    blocked: "You don block {name}.",
    contactBlocked:
      "For everybody safety, abeg no share phone number, email, social media, link or other app for here. Make una talk inside ThrivingMama.",
    notSent: "This message no fit send.",
    reportThanks: "Thank you say you tell us. Our team go check this report.",
    pauseQ: "Pause mama support? New mamas no go see you. You fit join back any time.",
    removePhotoQ: "Remove your photo?",
    profileUpdated: "Your profile don update.",
  },
};

/** Fills {placeholders}: fill("Hi {name}", { name: "Ada" }) -> "Hi Ada". */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
