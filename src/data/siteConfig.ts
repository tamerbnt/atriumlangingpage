import { LocalizedText, PageRoute } from '../types';
import paperTextureUrl from '../assets/images/pure_handled_paper_surface_1797258005592.webp';

const ENV_EMAIL = ((import.meta.env.VITE_CONTACT_EMAIL as string) || '').trim();
const ENV_PHONE = ((import.meta.env.VITE_CONTACT_PHONE as string) || '').trim();
const ENV_WHATSAPP = ((import.meta.env.VITE_WHATSAPP_NUMBER as string) || '').trim();

export const SITE_CONFIG: {
  brandName: string;
  routes: Record<PageRoute, string>;
  locationLabel: LocalizedText;
  contact: {
    displayPhone: string;
    contactEmail: string;
    whatsappNumber: string;
    officeAddress: LocalizedText;
    contactVerificationTag: LocalizedText;
    whatsappPlaceholder: LocalizedText;
  };
  images: {
    hero: string;
    method: string;
    caseStudy: string;
    platform: string;
    team: string;
    paperTexture: string;
    ownerChaos: string;
    socialNoTracking: string;
    unalignedTeam: string;
    siteAnalysis: string;
    threeOptions: string;
    trainingWhiteboard: string;
    documentHandover: string;
    platformOwner: string;
    shopTransformed: string;
    atriumInterior: string;
    sectorGym: string;
    sectorBeauty: string;
    sectorMedical: string;
    sectorAuto: string;
    sectorLogistics: string;
    sectorAgri: string;
    storyAfterClosing: string;
    storyAdFollowup: string;
    storyFloorAudit: string;
    storyHandsOnCoaching: string;
    storyManualHandover: string;
    archScorecardCheck: string;
    resultsHandoverHero: string;
    contactHydraOffice: string;
    servicesMonthlyRetainer: string;
    sectorRetailPos: string;
    sectorRealEstate: string;
    sectorConstruction: string;
    sectorProjectsAgency: string;
    sectorRentalBooking: string;
    sectorEducationTraining: string;
    sectorWholesaleTrading: string;
    sectorManufacturing: string;
    sectorLegalAccounting: string;
    sectorFreelanceSolo: string;
    archDiagnosticWalk: string;
    methodAuditWalkthrough: string;
    methodBlueprintOptions: string;
    methodTeamWorkshop: string;
    servicesDiagnosticBrief: string;
    servicesRolloutFloor: string;
    platformMultiBranchHero: string;
    projectsShiftBefore: string;
    projectsShiftAfter: string;
  };
  thumbs: {
    hero: string;
    method: string;
    caseStudy: string;
    platform: string;
    team: string;
    ownerChaos: string;
    socialNoTracking: string;
    unalignedTeam: string;
    siteAnalysis: string;
    threeOptions: string;
    trainingWhiteboard: string;
    documentHandover: string;
    platformOwner: string;
    shopTransformed: string;
    atriumInterior: string;
    sectorGym: string;
    sectorBeauty: string;
    sectorMedical: string;
    sectorAuto: string;
    sectorLogistics: string;
    sectorAgri: string;
    storyAfterClosing: string;
    storyAdFollowup: string;
    storyFloorAudit: string;
    storyHandsOnCoaching: string;
    storyManualHandover: string;
    archScorecardCheck: string;
    resultsHandoverHero: string;
    contactHydraOffice: string;
    servicesMonthlyRetainer: string;
    sectorRetailPos: string;
    sectorRealEstate: string;
    sectorConstruction: string;
    sectorProjectsAgency: string;
    sectorRentalBooking: string;
    sectorEducationTraining: string;
    sectorWholesaleTrading: string;
    sectorManufacturing: string;
    sectorLegalAccounting: string;
    sectorFreelanceSolo: string;
    archDiagnosticWalk: string;
    methodAuditWalkthrough: string;
    methodBlueprintOptions: string;
    methodTeamWorkshop: string;
    servicesDiagnosticBrief: string;
    servicesRolloutFloor: string;
    platformMultiBranchHero: string;
    projectsShiftBefore: string;
    projectsShiftAfter: string;
  };
} = {
  brandName: 'Atrium',
  routes: {
    home: '/',
    method: '/methode',
    about: '/qui-sommes-nous',
    services: '/services',
    platform: '/plateforme',
    proof: '/preuves',
    scorecard: '/scorecard',
    contact: '/contact',
    profile: '/profil',
    auth: '/connexion',
    index: '/index',
  },
  locationLabel: {
    fr: '',
    ar: '',
    en: '',
  },
  contact: {
    displayPhone: ENV_PHONE,
    contactEmail: ENV_EMAIL,
    whatsappNumber: ENV_WHATSAPP.replace(/[^\d]/g, ''),
    officeAddress: {
      fr: '',
      ar: '',
      en: '',
    },
    contactVerificationTag: {
      fr: 'Accueil sur rendez-vous',
      ar: 'استقبال بموعد مسبق',
      en: 'By appointment',
    },
    whatsappPlaceholder: {
      fr: 'Réponse directe sous 24h ouvrées.',
      ar: 'رد مباشر خلال 24 ساعة عمل.',
      en: 'Direct reply within 24 business hours.',
    },
  },
  images: {
    hero: '/src/assets/images/hero_atrium_consultancy_1796997241587.webp',
    method: '/src/assets/images/method_blueprint_review_1796997241916.webp',
    caseStudy: '/src/assets/images/case_industrial_algeria_1796997242836.webp',
    platform: '/src/assets/images/platform_operations_view_1796997242921.webp',
    team: '/src/assets/images/about_algiers_team_1796997242441.webp',
    paperTexture: paperTextureUrl,
    ownerChaos: '/src/assets/images/scenario_owner_after_closing_1797119451168.webp',
    socialNoTracking: '/src/assets/images/scenario_social_no_tracking_1797119452108.webp',
    unalignedTeam: '/src/assets/images/scenario_unaligned_team_1797119452686.webp',
    siteAnalysis: '/src/assets/images/scenario_site_analysis_1797119453573.webp',
    threeOptions: '/src/assets/images/scenario_three_options_1797119453455.webp',
    trainingWhiteboard: '/src/assets/images/scenario_training_whiteboard_1797119524021.webp',
    documentHandover: '/src/assets/images/scenario_document_handover_1797119526332.webp',
    platformOwner: '/src/assets/images/scenario_platform_owner_1797119529405.webp',
    shopTransformed: '/src/assets/images/scenario_shop_transformed_1797119525431.webp',
    atriumInterior: '/src/assets/images/scenario_atrium_interior_1797119525831.webp',
    sectorGym: '/src/assets/images/sector_gym_membership_1797731312216.webp',
    sectorBeauty: '/src/assets/images/sector_beauty_salon_1797731310529.webp',
    sectorMedical: '/src/assets/images/sector_medical_clinic_1797731310786.webp',
    sectorAuto: '/src/assets/images/sector_auto_garage_1797731311524.webp',
    sectorLogistics: '/src/assets/images/sector_logistics_hub_1797731311778.webp',
    sectorAgri: '/src/assets/images/sector_agri_farming_1797731312767.webp',
    storyAfterClosing: '/src/assets/images/story_after_closing_1797957779885.jpg',
    storyAdFollowup: '/src/assets/images/story_ad_followup_1797957780018.jpg',
    storyFloorAudit: '/src/assets/images/story_floor_audit_1797957780069.jpg',
    storyHandsOnCoaching: '/src/assets/images/story_hands_on_coaching_1797957780715.jpg',
    storyManualHandover: '/src/assets/images/story_manual_handover_1797957781359.jpg',
    archScorecardCheck: '/src/assets/images/arch_scorecard_check_1797957783448.jpg',
    resultsHandoverHero: '/src/assets/images/results_handover_hero_1797958289421.jpg',
    contactHydraOffice: '/src/assets/images/contact_hydra_office_1797958289643.jpg',
    servicesMonthlyRetainer: '/src/assets/images/services_monthly_retainer_1797958290930.jpg',
    sectorRetailPos: '/src/assets/images/sector_retail_pos_1797958290993.jpg',
    sectorRealEstate: '/src/assets/images/sector_real_estate_1797958291075.jpg',
    sectorConstruction: '/src/assets/images/sector_construction_1797958292386.jpg',
    sectorProjectsAgency: '/src/assets/images/sector_projects_agency_1797958424771.jpg',
    sectorRentalBooking: '/src/assets/images/sector_rental_booking_1797958426488.jpg',
    sectorEducationTraining: '/src/assets/images/sector_education_training_1797958424842.jpg',
    sectorWholesaleTrading: '/src/assets/images/sector_wholesale_trading_1797958426625.jpg',
    sectorManufacturing: '/src/assets/images/sector_manufacturing_1797958428419.jpg',
    sectorLegalAccounting: '/src/assets/images/sector_legal_accounting_1797958428514.jpg',
    sectorFreelanceSolo: '/src/assets/images/sector_freelance_solo_1797958759862.jpg',
    archDiagnosticWalk: '/src/assets/images/arch_diagnostic_walk_1797958761746.jpg',
    methodAuditWalkthrough: '/src/assets/images/method_audit_walkthrough_1797976494960.jpg',
    methodBlueprintOptions: '/src/assets/images/method_blueprint_options_1797976494601.jpg',
    methodTeamWorkshop: '/src/assets/images/method_team_workshop_1797976495430.jpg',
    servicesDiagnosticBrief: '/src/assets/images/services_diagnostic_brief_1797976495515.jpg',
    servicesRolloutFloor: '/src/assets/images/services_rollout_floor_1797976496146.jpg',
    platformMultiBranchHero: '/src/assets/images/platform_multi_branch_hero_1797976496090.jpg',
    projectsShiftBefore: '/src/assets/images/projects_shift_before_1798403559009.jpg',
    projectsShiftAfter: '/src/assets/images/projects_shift_after_1798403555897.jpg',
  },
  thumbs: {
    hero: '/src/assets/images/thumbs/hero_atrium_consultancy_1796997241587.webp',
    method: '/src/assets/images/thumbs/method_blueprint_review_1796997241916.webp',
    caseStudy: '/src/assets/images/thumbs/case_industrial_algeria_1796997242836.webp',
    platform: '/src/assets/images/thumbs/platform_operations_view_1796997242921.webp',
    team: '/src/assets/images/thumbs/about_algiers_team_1796997242441.webp',
    ownerChaos: '/src/assets/images/thumbs/scenario_owner_after_closing_1797119451168.webp',
    socialNoTracking: '/src/assets/images/thumbs/scenario_social_no_tracking_1797119452108.webp',
    unalignedTeam: '/src/assets/images/thumbs/scenario_unaligned_team_1797119452686.webp',
    siteAnalysis: '/src/assets/images/thumbs/scenario_site_analysis_1797119453573.webp',
    threeOptions: '/src/assets/images/thumbs/scenario_three_options_1797119453455.webp',
    trainingWhiteboard: '/src/assets/images/thumbs/scenario_training_whiteboard_1797119524021.webp',
    documentHandover: '/src/assets/images/thumbs/scenario_document_handover_1797119526332.webp',
    platformOwner: '/src/assets/images/thumbs/scenario_platform_owner_1797119529405.webp',
    shopTransformed: '/src/assets/images/thumbs/scenario_shop_transformed_1797119525431.webp',
    atriumInterior: '/src/assets/images/thumbs/scenario_atrium_interior_1797119525831.webp',
    sectorGym: '/src/assets/images/thumbs/sector_gym_membership_1797731312216.webp',
    sectorBeauty: '/src/assets/images/thumbs/sector_beauty_salon_1797731310529.webp',
    sectorMedical: '/src/assets/images/thumbs/sector_medical_clinic_1797731310786.webp',
    sectorAuto: '/src/assets/images/thumbs/sector_auto_garage_1797731311524.webp',
    sectorLogistics: '/src/assets/images/thumbs/sector_logistics_hub_1797731311778.webp',
    sectorAgri: '/src/assets/images/thumbs/sector_agri_farming_1797731312767.webp',
    storyAfterClosing: '/src/assets/images/story_after_closing_1797957779885.jpg',
    storyAdFollowup: '/src/assets/images/story_ad_followup_1797957780018.jpg',
    storyFloorAudit: '/src/assets/images/story_floor_audit_1797957780069.jpg',
    storyHandsOnCoaching: '/src/assets/images/story_hands_on_coaching_1797957780715.jpg',
    storyManualHandover: '/src/assets/images/story_manual_handover_1797957781359.jpg',
    archScorecardCheck: '/src/assets/images/arch_scorecard_check_1797957783448.jpg',
    resultsHandoverHero: '/src/assets/images/results_handover_hero_1797958289421.jpg',
    contactHydraOffice: '/src/assets/images/contact_hydra_office_1797958289643.jpg',
    servicesMonthlyRetainer: '/src/assets/images/services_monthly_retainer_1797958290930.jpg',
    sectorRetailPos: '/src/assets/images/sector_retail_pos_1797958290993.jpg',
    sectorRealEstate: '/src/assets/images/sector_real_estate_1797958291075.jpg',
    sectorConstruction: '/src/assets/images/sector_construction_1797958292386.jpg',
    sectorProjectsAgency: '/src/assets/images/sector_projects_agency_1797958424771.jpg',
    sectorRentalBooking: '/src/assets/images/sector_rental_booking_1797958426488.jpg',
    sectorEducationTraining: '/src/assets/images/sector_education_training_1797958424842.jpg',
    sectorWholesaleTrading: '/src/assets/images/sector_wholesale_trading_1797958426625.jpg',
    sectorManufacturing: '/src/assets/images/sector_manufacturing_1797958428419.jpg',
    sectorLegalAccounting: '/src/assets/images/sector_legal_accounting_1797958428514.jpg',
    sectorFreelanceSolo: '/src/assets/images/sector_freelance_solo_1797958759862.jpg',
    archDiagnosticWalk: '/src/assets/images/arch_diagnostic_walk_1797958761746.jpg',
    methodAuditWalkthrough: '/src/assets/images/method_audit_walkthrough_1797976494960.jpg',
    methodBlueprintOptions: '/src/assets/images/method_blueprint_options_1797976494601.jpg',
    methodTeamWorkshop: '/src/assets/images/method_team_workshop_1797976495430.jpg',
    servicesDiagnosticBrief: '/src/assets/images/services_diagnostic_brief_1797976495515.jpg',
    servicesRolloutFloor: '/src/assets/images/services_rollout_floor_1797976496146.jpg',
    platformMultiBranchHero: '/src/assets/images/platform_multi_branch_hero_1797976496090.jpg',
    projectsShiftBefore: '/src/assets/images/projects_shift_before_1798403559009.jpg',
    projectsShiftAfter: '/src/assets/images/projects_shift_after_1798403555897.jpg',
  },
};

export function buildWhatsAppUrl(message: string): string {
  const digits = SITE_CONFIG.contact.whatsappNumber;
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
