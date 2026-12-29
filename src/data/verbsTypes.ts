import { LocalizedText } from '../types';

export type VerbFamilyId = 'customers' | 'money' | 'owner-people' | 'systems-growth';

export type VerbBatch = 'A' | 'B';

export interface VerbEntry {
  id: string;
  familyId: VerbFamilyId;
  batch: VerbBatch;
  index: string;
  verb: LocalizedText;
  solution: LocalizedText;
  questions: LocalizedText[];
  ownerGets: LocalizedText;
  suggestedPackage: 'diagnostic' | 'social-starter' | 'restructure' | 'retainer';
  sectorNote?: LocalizedText;
}

export interface VerbFamilyMeta {
  id: VerbFamilyId;
  number: string;
  title: LocalizedText;
  tagline: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
}
