import type { FieldDef } from '../types';

/**
 * Zones du parcours « bilan par zone » : pour chaque zone douloureuse, les outils
 * d'examen locaux, les régions voisines à explorer et les modèles de bilan proches.
 * Rédigé pour l'exercice, non relu par un kinésithérapeute : à ajuster par la praticienne.
 */

export type ZoneId =
  | 'tete'
  | 'cervical'
  | 'epaule'
  | 'coude'
  | 'poignet'
  | 'thoracique'
  | 'lombaire'
  | 'abdomen'
  | 'hanche'
  | 'genou'
  | 'cheville'
  /* Zones qu'on n'indique pas sur le schéma, mais qu'on explore autour d'une douleur */
  | 'nerfs_ms'
  | 'nerfs_mi'
  | 'tronc'
  | 'pelvien';

export interface Voisine {
  zone: ZoneId;
  raison: string;
}

export interface ZoneDef {
  id: ZoneId;
  label: string;
  /** Absent du schéma : proposée seulement comme zone à explorer */
  cachee?: boolean;
  /** Outils de l'examen local : items de la bibliothèque ou mesures ci-dessous (OUTILS_PROPRES) */
  outils: string[];
  /** Quelques outils rapides, utilisés quand la zone est explorée en tant que voisine */
  depistage: string[];
  voisines: Voisine[];
  /** Modèles de bilan complets qui couvrent la zone */
  modeles: string[];
}

/** Outils proposés pour toute douleur, quelle que soit la zone. */
export const OUTILS_GENERAUX = ['en', 'drapeaux_recherche', 'psfs', 'hdv_sommeil', 'hdv_activite', 'hdv_stress', 'tampa', 'pcs', 'csi', 'cotation_mrc'];
/** Outils généraux cochés d'office. */
export const GENERAUX_ESSENTIELS = ['en', 'drapeaux_recherche', 'psfs'];

const amplitude = (id: string, label: string, max = 180): FieldDef => ({ id, label, type: 'bilateral', unit: '°', min: 0, max });

/** Mesures sans fiche dans la bibliothèque, propres au parcours. */
export const OUTILS_PROPRES: Record<string, { field: FieldDef; objectif: string }> = {
  amp_cervical_rotation: { field: amplitude('amp_cervical_rotation', 'Rotation cervicale', 90), objectif: 'Amplitude active de rotation de la tête, à droite et à gauche.' },
  amp_cervical_inclinaison: { field: amplitude('amp_cervical_inclinaison', 'Inclinaison cervicale', 60), objectif: 'Amplitude active d’inclinaison latérale.' },
  amp_cervical_flex_ext: { field: { id: 'amp_cervical_flex_ext', label: 'Distance menton-sternum (flexion / extension)', type: 'textarea', placeholder: 'Flexion : … cm · Extension : … cm' }, objectif: 'Repère simple de la flexion et de l’extension du cou.' },
  atm_ouverture: { field: { id: 'atm_ouverture', label: 'Ouverture buccale', type: 'number', unit: 'mm', min: 0, max: 70 }, objectif: 'Distance entre les incisives en ouverture maximale ; déviation éventuelle à noter.' },
  amp_epaule_flexion: { field: amplitude('amp_epaule_flexion', 'Flexion de l’épaule'), objectif: 'Élévation antérieure active, puis passive si limitée.' },
  amp_epaule_abduction: { field: amplitude('amp_epaule_abduction', 'Abduction de l’épaule'), objectif: 'Élévation latérale ; noter un arc douloureux.' },
  amp_epaule_re: { field: amplitude('amp_epaule_re', 'Rotation externe coude au corps (RE1)', 90), objectif: 'Une perte passive marquée oriente vers une capsulite.' },
  amp_epaule_ri: { field: { id: 'amp_epaule_ri', label: 'Rotation interne (main dans le dos)', type: 'text', placeholder: 'D : T12 · G : L1' }, objectif: 'Niveau vertébral atteint par le pouce.' },
  amp_coude: { field: amplitude('amp_coude', 'Flexion / extension du coude', 150), objectif: 'Amplitude du coude ; noter un flessum.' },
  amp_pronosupination: { field: amplitude('amp_pronosupination', 'Pronation / supination', 90), objectif: 'Rotations de l’avant-bras, coude au corps fléchi à 90°.' },
  amp_poignet: { field: amplitude('amp_poignet', 'Flexion / extension du poignet', 90), objectif: 'Amplitude active du poignet.' },
  amp_thoracique_rotation: { field: amplitude('amp_thoracique_rotation', 'Rotation thoracique assise', 70), objectif: 'Rotation du tronc bassin bloqué, assis ou à genoux.' },
  dds: { field: { id: 'dds', label: 'Distance doigts-sol', type: 'number', unit: 'cm', min: 0, max: 60 }, objectif: 'Flexion globale du tronc, genoux tendus.' },
  amp_hanche_flexion: { field: amplitude('amp_hanche_flexion', 'Flexion de hanche', 140), objectif: 'Amplitude en décubitus dorsal, genou fléchi.' },
  amp_hanche_ri: { field: amplitude('amp_hanche_ri', 'Rotation interne de hanche', 60), objectif: 'Souvent la première limitée dans l’arthrose et le conflit.' },
  amp_hanche_re: { field: amplitude('amp_hanche_re', 'Rotation externe de hanche', 60), objectif: 'À 90° de flexion ou en procubitus.' },
  amp_genou: { field: amplitude('amp_genou', 'Flexion du genou', 160), objectif: 'Amplitude active et passive ; noter un flessum.' },
  amp_cheville_fd: { field: amplitude('amp_cheville_fd', 'Flexion dorsale de cheville (genou tendu)', 40), objectif: 'Complète la fente en charge.' },
};

export const ZONES: Record<ZoneId, ZoneDef> = {
  tete: {
    id: 'tete',
    label: 'Tête et mâchoire',
    outils: ['hdi', 'atm_ouverture', 'flexion_rotation', 'ccft', 'sharp_purser', 'examen_neuro', 'dix_hallpike'],
    depistage: ['flexion_rotation', 'atm_ouverture'],
    voisines: [
      { zone: 'cervical', raison: 'Les céphalées d’origine cervicale partent souvent des cervicales hautes.' },
      { zone: 'thoracique', raison: 'La posture du haut du dos entretient les tensions de la nuque et de la mâchoire.' },
    ],
    modeles: ['msk-cervical', 'vestibulaire'],
  },
  cervical: {
    id: 'cervical',
    label: 'Cervicales',
    outils: ['amp_cervical_rotation', 'amp_cervical_inclinaison', 'amp_cervical_flex_ext', 'spurling', 'spurling_distraction', 'flexion_rotation', 'ccft', 'sharp_purser', 'ulnt1', 'examen_neuro', 'ndi'],
    depistage: ['amp_cervical_rotation', 'spurling', 'spurling_distraction'],
    voisines: [
      { zone: 'nerfs_ms', raison: 'Une douleur qui descend dans le bras peut venir d’une racine nerveuse.' },
      { zone: 'thoracique', raison: 'Une raideur du haut du dos surcharge les cervicales.' },
      { zone: 'epaule', raison: 'Une épaule douloureuse peut donner des douleurs au trapèze et à la nuque.' },
      { zone: 'tete', raison: 'Rechercher des céphalées ou une atteinte de la mâchoire associées.' },
    ],
    modeles: ['msk-cervical'],
  },
  epaule: {
    id: 'epaule',
    label: 'Épaule',
    outils: [
      'amp_epaule_flexion', 'amp_epaule_abduction', 'amp_epaule_re', 'amp_epaule_ri',
      'arc_douloureux', 'neer', 'hawkins', 'jobe', 'patte', 'lift_off', 'belly_press', 'lag_re', 'drop_arm',
      'speed', 'yergason', 'obrien', 'cross_arm', 'apprehension', 'sulcus', 'assistance_scapulaire',
      'constant', 'spadi', 'oxford_epaule', 'quickdash',
    ],
    depistage: ['amp_epaule_flexion', 'amp_epaule_re', 'arc_douloureux', 'hawkins'],
    voisines: [
      { zone: 'cervical', raison: 'Les cervicales projettent souvent une douleur vers l’épaule : à éliminer en premier.' },
      { zone: 'nerfs_ms', raison: 'Fourmillements ou douleur sous le coude : penser au plexus et aux nerfs du bras.' },
      { zone: 'thoracique', raison: 'Sans mobilité du haut du dos et de l’omoplate, le bras ne monte pas complètement.' },
      { zone: 'tronc', raison: 'Le gainage transmet la force des jambes au bras, surtout chez le sportif.' },
      { zone: 'coude', raison: 'Le biceps et les épicondyliens relient l’épaule au coude.' },
    ],
    modeles: ['msk-epaule'],
  },
  coude: {
    id: 'coude',
    label: 'Coude',
    outils: ['amp_coude', 'amp_pronosupination', 'cozen', 'mill', 'golfer', 'grip_cotes', 'oxford_coude', 'mayo_coude', 'quickdash'],
    depistage: ['grip_cotes', 'cozen'],
    voisines: [
      { zone: 'cervical', raison: 'Une épicondylalgie rebelle peut avoir une composante cervicale (C5-C6).' },
      { zone: 'nerfs_ms', raison: 'Nerf radial et nerf ulnaire passent au coude.' },
      { zone: 'epaule', raison: 'Une épaule faible fait compenser l’avant-bras.' },
      { zone: 'poignet', raison: 'Les muscles épicondyliens agissent sur le poignet.' },
    ],
    modeles: ['msk-coude-main'],
  },
  poignet: {
    id: 'poignet',
    label: 'Poignet et main',
    outils: ['amp_poignet', 'phalen', 'tinel', 'durkan', 'finkelstein', 'froment', 'watson', 'grip_cotes', 'pinch', 'kapandji', 'prwe', 'boston', 'quickdash'],
    depistage: ['grip_cotes', 'phalen'],
    voisines: [
      { zone: 'nerfs_ms', raison: 'Fourmillements des doigts : canal carpien, ou nerf comprimé plus haut.' },
      { zone: 'coude', raison: 'Le nerf ulnaire et les muscles de l’avant-bras partent du coude.' },
      { zone: 'cervical', raison: 'Une racine cervicale peut donner des signes dans la main.' },
    ],
    modeles: ['msk-coude-main'],
  },
  thoracique: {
    id: 'thoracique',
    label: 'Dos (thoracique) et thorax',
    outils: ['amp_thoracique_rotation', 'ampliation', 'assistance_scapulaire', 'drapeaux_recherche'],
    depistage: ['amp_thoracique_rotation'],
    voisines: [
      { zone: 'cervical', raison: 'Cervicales et dorsales hautes fonctionnent ensemble.' },
      { zone: 'lombaire', raison: 'La charnière thoraco-lombaire compense souvent une raideur dorsale.' },
      { zone: 'tronc', raison: 'L’endurance des muscles du tronc protège le dos.' },
    ],
    modeles: ['general-base'],
  },
  lombaire: {
    id: 'lombaire',
    label: 'Bas du dos',
    outils: [
      'dds', 'schober', 'centralisation', 'instabilite_procubitus', 'lasegue', 'slump', 'leri', 'radiculopathie',
      'cluster_sacro_iliaque', 'gaenslen', 'sorensen', 'shirado',
      'roland_morris', 'quebec', 'orebro_court', 'fabq_physique', 'startback_total', 'startback_psy', 'startback_risque',
    ],
    depistage: ['dds', 'centralisation', 'cluster_sacro_iliaque'],
    voisines: [
      { zone: 'nerfs_mi', raison: 'Douleur dans la jambe : rechercher une atteinte radiculaire (sciatique, cruralgie).' },
      { zone: 'hanche', raison: 'Une hanche raide ou douloureuse fait travailler le bas du dos à sa place.' },
      { zone: 'tronc', raison: 'L’endurance des extenseurs et du gainage oriente la rééducation.' },
      { zone: 'thoracique', raison: 'Une raideur thoracique augmente les contraintes lombaires.' },
    ],
    modeles: ['msk-lombalgie'],
  },
  abdomen: {
    id: 'abdomen',
    label: 'Abdomen et sangle abdominale',
    outils: ['diastasis', 'ampliation', 'sf_fuites'],
    depistage: ['diastasis'],
    voisines: [
      { zone: 'tronc', raison: 'Évaluer l’endurance et la coordination de la sangle abdominale.' },
      { zone: 'lombaire', raison: 'Une douleur abdominale basse peut venir du rachis lombaire.' },
      { zone: 'pelvien', raison: 'Après une grossesse ou une chirurgie, explorer le périnée.' },
    ],
    modeles: ['perineo-post-partum'],
  },
  hanche: {
    id: 'hanche',
    label: 'Hanche, aine et fesse',
    outils: [
      'amp_hanche_flexion', 'amp_hanche_ri', 'amp_hanche_re', 'faber', 'fadir', 'log_roll', 'thomas', 'ober', 'ely',
      'trendelenburg', 'squeeze_adducteurs', 'hoos', 'womac', 'harris', 'lequesne', 'hagos', 'ihot12',
    ],
    depistage: ['amp_hanche_ri', 'faber', 'fadir'],
    voisines: [
      { zone: 'lombaire', raison: 'Une douleur de fesse vient souvent du bas du dos ou de la sacro-iliaque.' },
      { zone: 'nerfs_mi', raison: 'Douleur qui descend dans la cuisse : penser au nerf sciatique ou crural.' },
      { zone: 'tronc', raison: 'Le contrôle du bassin dépend du gainage et des fessiers.' },
      { zone: 'genou', raison: 'Une douleur de hanche peut se projeter au genou, et inversement.' },
    ],
    modeles: ['msk-hanche'],
  },
  genou: {
    id: 'genou',
    label: 'Genou',
    outils: [
      'amp_genou', 'choc_rotulien', 'lag_extension', 'perimetrie', 'lachman', 'tiroir_post', 'pivot_shift', 'valgus_varus',
      'mcmurray', 'thessaly', 'apley', 'apprehension_rotule', 'zohlen', 'step_down', 'hop_test', 'y_balance',
      'koos', 'ikdc', 'lysholm', 'kujala', 'visa_p', 'acl_rsi',
    ],
    depistage: ['amp_genou', 'choc_rotulien', 'step_down'],
    voisines: [
      { zone: 'hanche', raison: 'Une faiblesse des fessiers laisse le genou partir en dedans.' },
      { zone: 'cheville', raison: 'Une cheville raide reporte les contraintes sur le genou.' },
      { zone: 'nerfs_mi', raison: 'Une racine lombaire (L3-L4) peut donner une douleur du genou.' },
    ],
    modeles: ['msk-genou', 'msk-lca'],
  },
  cheville: {
    id: 'cheville',
    label: 'Cheville et pied',
    outils: [
      'ottawa', 'amp_cheville_fd', 'lunge_test', 'tiroir_cheville', 'talar_tilt', 'squeeze_syndesmose', 'kleiger', 'thompson',
      'windlass', 'fpi', 'heel_rise', 'unipodal', 'y_balance', 'faam', 'cait', 'visa_a', 'olerud',
    ],
    depistage: ['lunge_test', 'unipodal'],
    voisines: [
      { zone: 'genou', raison: 'Après une entorse, le genou compense pendant la marche et le saut.' },
      { zone: 'hanche', raison: 'Le contrôle de la hanche protège contre les récidives d’entorse.' },
      { zone: 'nerfs_mi', raison: 'Fourmillements du pied : rechercher une atteinte nerveuse.' },
    ],
    modeles: ['msk-cheville'],
  },
  nerfs_ms: {
    id: 'nerfs_ms',
    label: 'Nerfs du membre supérieur',
    cachee: true,
    outils: ['ulnt1', 'examen_neuro', 'tinel', 'phalen', 'dn4'],
    depistage: ['ulnt1', 'examen_neuro'],
    voisines: [],
    modeles: [],
  },
  nerfs_mi: {
    id: 'nerfs_mi',
    label: 'Nerfs du membre inférieur',
    cachee: true,
    outils: ['lasegue', 'slump', 'leri', 'radiculopathie', 'examen_neuro', 'dn4'],
    depistage: ['lasegue', 'slump', 'examen_neuro'],
    voisines: [],
    modeles: [],
  },
  tronc: {
    id: 'tronc',
    label: 'Tronc et gainage (abdominaux, extenseurs)',
    cachee: true,
    outils: ['side_bridge', 'sorensen', 'shirado', 'ratio_endurance', 'diastasis'],
    depistage: ['side_bridge', 'sorensen', 'shirado'],
    voisines: [],
    modeles: [],
  },
  pelvien: {
    id: 'pelvien',
    label: 'Périnée',
    cachee: true,
    outils: ['sf_fuites', 'iciq', 'pad_test', 'sf_grossesses'],
    depistage: ['sf_fuites', 'iciq'],
    voisines: [],
    modeles: ['perineo-post-partum'],
  },
};

/** Zone clinique d'une région nommée par le schéma corporel (« épaule droite », « région lombaire »…). */
export function zoneDuLibelle(libelle: string): ZoneId | null {
  const l = libelle.toLowerCase();
  const regles: [RegExp, ZoneId][] = [
    [/^(tête|crâne)/, 'tete'],
    [/^(cou|nuque)/, 'cervical'],
    [/^(épaule|bras)/, 'epaule'],
    [/^(coude|avant-bras)/, 'coude'],
    [/^main/, 'poignet'],
    [/^(thorax|dos)/, 'thoracique'],
    [/lombaire/, 'lombaire'],
    [/^abdomen/, 'abdomen'],
    [/^(aine|fesse|cuisse)/, 'hanche'],
    [/^genou/, 'genou'],
    [/^(jambe|mollet|pied)/, 'cheville'],
  ];
  return regles.find(([re]) => re.test(l))?.[1] ?? null;
}

/** Zones proposées sous forme de boutons, à côté du schéma. */
export const ZONES_SCHEMA = (Object.values(ZONES) as ZoneDef[]).filter((z) => !z.cachee);
