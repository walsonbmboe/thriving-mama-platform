export interface EPDSQuestion {
  id: number;
  question: string;
  options: { value: number; label: string }[];
}

export interface EPDSResult {
  id: string;
  score: number;
  date: string;
  answers: number[];
}

export const epdsQuestions: EPDSQuestion[] = [
  {
    id: 1,
    question: "I have been able to laugh and see the funny side of things",
    options: [
      { value: 0, label: "As much as I always could" },
      { value: 1, label: "Not quite so much now" },
      { value: 2, label: "Definitely not so much now" },
      { value: 3, label: "Not at all" },
    ],
  },
  {
    id: 2,
    question: "I have looked forward with enjoyment to things",
    options: [
      { value: 0, label: "As much as I ever did" },
      { value: 1, label: "Rather less than I used to" },
      { value: 2, label: "Definitely less than I used to" },
      { value: 3, label: "Hardly at all" },
    ],
  },
  {
    id: 3,
    question: "I have blamed myself unnecessarily when things went wrong",
    options: [
      { value: 3, label: "Yes, most of the time" },
      { value: 2, label: "Yes, some of the time" },
      { value: 1, label: "Not very often" },
      { value: 0, label: "No, never" },
    ],
  },
  {
    id: 4,
    question: "I have been anxious or worried for no good reason",
    options: [
      { value: 0, label: "No, not at all" },
      { value: 1, label: "Hardly ever" },
      { value: 2, label: "Yes, sometimes" },
      { value: 3, label: "Yes, very often" },
    ],
  },
  {
    id: 5,
    question: "I have felt scared or panicky for no very good reason",
    options: [
      { value: 3, label: "Yes, quite a lot" },
      { value: 2, label: "Yes, sometimes" },
      { value: 1, label: "No, not much" },
      { value: 0, label: "No, not at all" },
    ],
  },
  {
    id: 6,
    question: "Things have been getting on top of me",
    options: [
      { value: 3, label: "Yes, most of the time I haven't been able to cope at all" },
      { value: 2, label: "Yes, sometimes I haven't been coping as well as usual" },
      { value: 1, label: "No, most of the time I have coped quite well" },
      { value: 0, label: "No, I have been coping as well as ever" },
    ],
  },
  {
    id: 7,
    question: "I have been so unhappy that I have had difficulty sleeping",
    options: [
      { value: 3, label: "Yes, most of the time" },
      { value: 2, label: "Yes, sometimes" },
      { value: 1, label: "Not very often" },
      { value: 0, label: "No, not at all" },
    ],
  },
  {
    id: 8,
    question: "I have felt sad or miserable",
    options: [
      { value: 3, label: "Yes, most of the time" },
      { value: 2, label: "Yes, quite often" },
      { value: 1, label: "Not very often" },
      { value: 0, label: "No, not at all" },
    ],
  },
  {
    id: 9,
    question: "I have been so unhappy that I have been crying",
    options: [
      { value: 3, label: "Yes, most of the time" },
      { value: 2, label: "Yes, quite often" },
      { value: 1, label: "Only occasionally" },
      { value: 0, label: "No, never" },
    ],
  },
  {
    id: 10,
    question: "The thought of harming myself has occurred to me",
    options: [
      { value: 3, label: "Yes, quite often" },
      { value: 2, label: "Sometimes" },
      { value: 1, label: "Hardly ever" },
      { value: 0, label: "Never" },
    ],
  },
];

/**
 * Validated French EPDS (Guedeney N. & Fermanian J., 1998, European Psychiatry 13:83-89).
 * Original scale: Cox J.L., Holden J.M. & Sagovsky R. (1987), British Journal of Psychiatry.
 *
 * Wording checked against three published copies (Revue du Praticien, HUG Geneva,
 * edinburghdepressionscale.com); where they differed, the wording shared by at
 * least two was used. Scores (`value`) match the English items exactly:
 * items 1-2 score 0 to 3 top-down; items 3-10 score 3 to 0 (item 4: 0 to 3).
 * Do not edit the wording without a clinical source.
 */
export const epdsQuestionsFr: EPDSQuestion[] | null = [
  {
    id: 1,
    question: "J'ai pu rire et prendre les choses du bon côté",
    options: [
      { value: 0, label: "Aussi souvent que d'habitude" },
      { value: 1, label: "Pas tout à fait autant" },
      { value: 2, label: "Vraiment beaucoup moins souvent ces jours-ci" },
      { value: 3, label: "Absolument pas" },
    ],
  },
  {
    id: 2,
    question: "Je me suis sentie confiante et joyeuse en pensant à l'avenir",
    options: [
      { value: 0, label: "Autant que d'habitude" },
      { value: 1, label: "Plutôt moins que d'habitude" },
      { value: 2, label: "Vraiment moins que d'habitude" },
      { value: 3, label: "Pratiquement pas" },
    ],
  },
  {
    id: 3,
    question: "Je me suis reproché, sans raisons, d'être responsable quand les choses allaient mal",
    options: [
      { value: 3, label: "Oui, la plupart du temps" },
      { value: 2, label: "Oui, parfois" },
      { value: 1, label: "Pas très souvent" },
      { value: 0, label: "Non, jamais" },
    ],
  },
  {
    id: 4,
    question: "Je me suis sentie inquiète ou soucieuse sans motifs",
    options: [
      { value: 0, label: "Non, pas du tout" },
      { value: 1, label: "Presque jamais" },
      { value: 2, label: "Oui, parfois" },
      { value: 3, label: "Oui, très souvent" },
    ],
  },
  {
    id: 5,
    question: "Je me suis sentie effrayée ou paniquée sans vraiment de raison",
    options: [
      { value: 3, label: "Oui, vraiment souvent" },
      { value: 2, label: "Oui, parfois" },
      { value: 1, label: "Non, pas très souvent" },
      { value: 0, label: "Non, pas du tout" },
    ],
  },
  {
    id: 6,
    question: "J'ai eu tendance à me sentir dépassée par les évènements",
    options: [
      { value: 3, label: "Oui, la plupart du temps, je me suis sentie incapable de faire face aux situations" },
      { value: 2, label: "Oui, parfois, je ne me suis pas sentie aussi capable de faire face que d'habitude" },
      { value: 1, label: "Non, j'ai pu faire face à la plupart des situations" },
      { value: 0, label: "Non, je me suis sentie aussi efficace que d'habitude" },
    ],
  },
  {
    id: 7,
    question: "Je me suis sentie si malheureuse que j'ai eu des problèmes de sommeil",
    options: [
      { value: 3, label: "Oui, la plupart du temps" },
      { value: 2, label: "Oui, parfois" },
      { value: 1, label: "Pas très souvent" },
      { value: 0, label: "Non, pas du tout" },
    ],
  },
  {
    id: 8,
    question: "Je me suis sentie triste ou peu heureuse",
    options: [
      { value: 3, label: "Oui, la plupart du temps" },
      { value: 2, label: "Oui, très souvent" },
      { value: 1, label: "Pas très souvent" },
      { value: 0, label: "Non, pas du tout" },
    ],
  },
  {
    id: 9,
    question: "Je me suis sentie si malheureuse que j'en ai pleuré",
    options: [
      { value: 3, label: "Oui, la plupart du temps" },
      { value: 2, label: "Oui, très souvent" },
      { value: 1, label: "Seulement de temps en temps" },
      { value: 0, label: "Non, jamais" },
    ],
  },
  {
    id: 10,
    question: "Il m'est arrivé de penser à me faire du mal",
    options: [
      { value: 3, label: "Oui, très souvent" },
      { value: 2, label: "Parfois" },
      { value: 1, label: "Presque jamais" },
      { value: 0, label: "Jamais" },
    ],
  },
];

export const mockEPDSHistory: EPDSResult[] = [
  { id: "epds-001", score: 8, date: "2026-06-10", answers: [1, 1, 1, 1, 0, 1, 1, 1, 1, 0] },
  { id: "epds-002", score: 12, date: "2026-05-27", answers: [2, 1, 2, 1, 1, 2, 1, 1, 1, 0] },
  { id: "epds-003", score: 14, date: "2026-05-13", answers: [2, 2, 2, 2, 1, 2, 1, 1, 1, 0] },
  { id: "epds-004", score: 11, date: "2026-04-29", answers: [1, 2, 1, 2, 1, 1, 1, 1, 1, 0] },
];
