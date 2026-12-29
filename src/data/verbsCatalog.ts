import { VERBS_DATA_A } from './verbsDataA';
import { VERBS_DATA_B } from './verbsDataB';
import { VerbEntry, VerbFamilyId, VerbFamilyMeta } from './verbsTypes';

export type { VerbBatch, VerbEntry, VerbFamilyId, VerbFamilyMeta } from './verbsTypes';

export const WWD_IMAGES = {
  hero: '/src/assets/images/wwd_hero_session_v3_1798426903219.jpg',
  customers: '/src/assets/images/wwd_customers_v3_1798426904089.jpg',
  money: '/src/assets/images/wwd_money_v3_1798426906048.jpg',
  ownerPeople: '/src/assets/images/wwd_owner_people_v3_1798426906536.jpg',
  systemsGrowth: '/src/assets/images/wwd_systems_growth_v3_1798426908271.jpg',
  diagnosticDossier: '/src/assets/images/wwd_diagnostic_dossier_v3_1798426908709.jpg',
} as const;

export const VERB_FAMILIES: VerbFamilyMeta[] = [
  {
    id: 'customers',
    number: '01',
    title: { en: 'Customers', fr: 'Clients', ar: 'الزبائن' },
    tagline: {
      en: 'From first scroll to paid, returning client.',
      fr: 'Du premier regard jusqu’au client fidèle qui paie juste.',
      ar: 'من أول ظهور حتى الزبون الذي يدفع ويعود.',
    },
    image: WWD_IMAGES.customers,
    imageAlt: {
      en: 'Evening counter exchange in an Algiers business photographed with direct flash',
      fr: 'Échange au comptoir en soirée dans un commerce à Alger, au flash direct',
      ar: 'نقاش عند المنضدة مساءً داخل محل في الجزائر العاصمة بإضاءة فلاش مباشرة',
    },
  },
  {
    id: 'money',
    number: '02',
    title: { en: 'Money', fr: 'Argent', ar: 'المال' },
    tagline: {
      en: 'Stop wondering why good sales leave empty cash.',
      fr: 'Comprendre enfin pourquoi de bonnes ventes laissent une caisse vide.',
      ar: 'توقف عن التساؤل لماذا تترك المبيعات القوية صندوقاً فارغاً.',
    },
    image: WWD_IMAGES.money,
    imageAlt: {
      en: 'Two men checking a steel cashbox, receipts, and ledger at night under direct flash',
      fr: 'Deux hommes vérifiant caisse métallique, reçus et registre le soir au flash direct',
      ar: 'رجلان يراجعان صندوق المال والإيصالات والسجل ليلاً تحت فلاش مباشر',
    },
  },
  {
    id: 'owner-people',
    number: '03',
    title: { en: 'Owner & people', fr: 'Dirigeant & équipe', ar: 'المدير والفريق' },
    tagline: {
      en: 'A team that executes by routine, not by waiting for you.',
      fr: 'Une équipe qui avance par routine sans tout attendre de vous.',
      ar: 'فريق ينفّذ بنظام واضح دون انتظارك في كل تفصيلة.',
    },
    image: WWD_IMAGES.ownerPeople,
    imageAlt: {
      en: 'Three men huddled over folded plans in an Algiers workshop at dusk under direct flash',
      fr: 'Trois hommes réunis autour de plans dans un atelier à Alger, au flash direct',
      ar: 'ثلاثة رجال يجتمعون حول مخططات العمل داخل ورشة مساءً تحت فلاش مباشر',
    },
  },
  {
    id: 'systems-growth',
    number: '04',
    title: { en: 'Systems & growth', fr: 'Systèmes & croissance', ar: 'الأنظمة والنمو' },
    tagline: {
      en: 'One set of numbers across every desk, branch, and month.',
      fr: 'Un seul jeu de chiffres entre chaque poste, chaque agence et chaque mois.',
      ar: 'مرجع واحد للأرقام عبر كل مكتب وفرع وشهر.',
    },
    image: WWD_IMAGES.systemsGrowth,
    imageAlt: {
      en: 'Late-night operations manager organizing binders beside a matte tablet under direct flash',
      fr: 'Responsable des opérations classant des classeurs tard le soir au flash direct',
      ar: 'مدير عمليات يرتب الملفات ليلاً بجانب جهاز لوحي تحت فلاش مباشر',
    },
  },
];

export const ALL_VERBS: VerbEntry[] = [...VERBS_DATA_A, ...VERBS_DATA_B];

export function getVerbsByFamily(familyId: VerbFamilyId): VerbEntry[] {
  return ALL_VERBS.filter((v) => v.familyId === familyId);
}
