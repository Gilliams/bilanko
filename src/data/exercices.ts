import type { ZoneId } from './zones';

/**
 * Bibliothèque d'exercices pour les programmes à domicile.
 * Consignes rédigées pour l'exercice, non relues par un kinésithérapeute.
 */

export type Objectif = 'mobilite' | 'etirement' | 'renforcement' | 'controle' | 'proprio' | 'neuro' | 'cardio';

export const OBJECTIFS: Record<Objectif, { label: string; couleur: string }> = {
  mobilite: { label: 'Mobilité', couleur: '#1c7ed6' },
  etirement: { label: 'Étirement', couleur: '#0ca678' },
  renforcement: { label: 'Renforcement', couleur: '#e8590c' },
  controle: { label: 'Gainage et contrôle', couleur: '#7048e8' },
  proprio: { label: 'Équilibre et proprioception', couleur: '#d6336c' },
  neuro: { label: 'Mobilisation neurale', couleur: '#f59f00' },
  cardio: { label: 'Cardio et endurance', couleur: '#495057' },
};

export interface Prescription {
  series: number;
  reps?: string;
  duree?: string;
  repos?: string;
}

export interface Exercice {
  id: string;
  nom: string;
  zones: ZoneId[];
  objectif: Objectif;
  niveau: 1 | 2 | 3;
  materiel?: string;
  consignes: string;
  defaut: Prescription;
}

const ex = (id: string, nom: string, zones: ZoneId[], objectif: Objectif, niveau: 1 | 2 | 3, consignes: string, defaut: Prescription, materiel?: string): Exercice => ({ id, nom, zones, objectif, niveau, consignes, defaut, materiel });

export const EXERCICES: Exercice[] = [
  /* Cervicales et tête */
  ex('cerv_chin_tuck', 'Rentrer le menton (double menton)', ['cervical', 'tete'], 'controle', 1, 'Assis, dos droit. Reculez doucement la tête comme pour faire un double menton, sans baisser le regard. Tenez, relâchez.', { series: 3, reps: '10', duree: '5 s de maintien', repos: '30 s' }),
  ex('cerv_rotation', 'Rotations de la tête', ['cervical'], 'mobilite', 1, 'Assis, tournez lentement la tête d’un côté jusqu’à la gêne, revenez au centre, puis de l’autre côté.', { series: 2, reps: '10 de chaque côté', repos: '30 s' }),
  ex('cerv_trapeze', 'Étirement du trapèze supérieur', ['cervical', 'epaule'], 'etirement', 1, 'Assis, tenez le bord de la chaise d’une main. Inclinez la tête du côté opposé, oreille vers l’épaule, sans tourner.', { series: 3, duree: '30 s par côté', repos: '15 s' }),
  ex('cerv_isometrie', 'Isométrie du cou contre la main', ['cervical'], 'renforcement', 1, 'Main contre le front, puis sur la tempe, puis derrière la tête : poussez la tête contre la main sans bouger.', { series: 2, reps: '5 par direction', duree: '5 s', repos: '30 s' }),
  ex('atm_ouverture', 'Ouverture contrôlée de la mâchoire', ['tete'], 'mobilite', 1, 'Langue au palais, ouvrez lentement la bouche en gardant le menton bien dans l’axe, devant un miroir.', { series: 2, reps: '10', repos: '30 s' }),

  /* Épaule */
  ex('ep_pendulaire', 'Pendulaire', ['epaule'], 'mobilite', 1, 'Penché en avant, appui sur une table, laissez pendre le bras et faites de petits cercles détendus.', { series: 2, duree: '1 min', repos: '30 s' }),
  ex('ep_baton_flexion', 'Élévation assistée au bâton', ['epaule'], 'mobilite', 1, 'Allongé sur le dos, bâton tenu à deux mains : montez les bras au-dessus de la tête, le bon bras aide l’autre.', { series: 3, reps: '10', repos: '30 s' }, 'Bâton ou manche à balai'),
  ex('ep_glissement_mur', 'Glissement des avant-bras au mur', ['epaule', 'thoracique'], 'mobilite', 1, 'Face au mur, avant-bras posés : faites glisser les bras vers le haut en gardant les épaules basses.', { series: 3, reps: '10', repos: '30 s' }),
  ex('ep_re_elastique', 'Rotation externe à l’élastique', ['epaule'], 'renforcement', 2, 'Coude au corps fléchi à 90°, serviette sous le bras. Écartez la main vers l’extérieur contre l’élastique, revenez lentement.', { series: 3, reps: '12', repos: '45 s' }, 'Élastique'),
  ex('ep_ri_elastique', 'Rotation interne à l’élastique', ['epaule'], 'renforcement', 2, 'Même position, l’élastique tiré vers le ventre. Retour lent.', { series: 3, reps: '12', repos: '45 s' }, 'Élastique'),
  ex('ep_rowing', 'Tirage horizontal (rowing)', ['epaule', 'thoracique'], 'renforcement', 2, 'Tirez l’élastique vers vous, coudes près du corps, en rapprochant les omoplates. Pas d’épaules aux oreilles.', { series: 3, reps: '12', repos: '45 s' }, 'Élastique'),
  ex('ep_abduction_ext', 'Élévation latérale en rotation externe', ['epaule'], 'renforcement', 3, 'Pouces vers le haut, montez les bras dans un plan à 30° devant le corps, jusqu’à l’horizontale.', { series: 3, reps: '10', repos: '60 s' }, 'Haltères légers'),
  ex('ep_pompe_mur', 'Pompe au mur avec protraction', ['epaule', 'tronc'], 'controle', 2, 'Mains au mur : pompe, puis en fin de mouvement poussez encore pour écarter les omoplates.', { series: 3, reps: '10', repos: '45 s' }),
  ex('ep_capsule_post', 'Étirement postérieur de l’épaule (cross-body)', ['epaule'], 'etirement', 1, 'Amenez le bras devant la poitrine avec l’autre main, épaule basse.', { series: 3, duree: '30 s', repos: '15 s' }),
  ex('ep_sleeper', 'Étirement en rotation interne (sleeper)', ['epaule'], 'etirement', 2, 'Allongé sur le côté douloureux, bras à 90° devant vous. Avec l’autre main, abaissez doucement l’avant-bras vers la table.', { series: 3, duree: '30 s', repos: '15 s' }),

  /* Coude, poignet, main */
  ex('cd_excentrique_ext', 'Extension excentrique du poignet', ['coude', 'poignet'], 'renforcement', 2, 'Avant-bras posé, paume vers le bas. Montez le poignet avec l’autre main, puis descendez seul très lentement (3 s).', { series: 3, reps: '15', repos: '60 s' }, 'Haltère ou bouteille d’eau'),
  ex('cd_tyler', 'Torsion de barre souple', ['coude'], 'renforcement', 3, 'Tenez une barre souple à deux mains : tordez avec la main saine, déroulez lentement avec le côté douloureux.', { series: 3, reps: '15', repos: '60 s' }, 'Barre de torsion'),
  ex('cd_pronosup', 'Prono-supination au marteau', ['coude', 'poignet'], 'renforcement', 1, 'Coude au corps, tenez un marteau par le manche et tournez lentement la paume vers le haut, puis vers le bas.', { series: 3, reps: '12', repos: '45 s' }, 'Marteau'),
  ex('pg_etirement_flech', 'Étirement des fléchisseurs du poignet', ['poignet', 'coude'], 'etirement', 1, 'Bras tendu, paume vers l’avant, tirez les doigts vers vous avec l’autre main.', { series: 3, duree: '30 s', repos: '15 s' }),
  ex('pg_glissement_tendons', 'Glissements tendineux des doigts', ['poignet'], 'mobilite', 1, 'Enchaînez main ouverte, poing en crochet, poing fermé, poing à plat. Lentement.', { series: 2, reps: '10 enchaînements', repos: '30 s' }),
  ex('pg_balle', 'Serrer une balle souple', ['poignet', 'coude'], 'renforcement', 1, 'Serrez la balle 3 s, relâchez complètement.', { series: 3, reps: '15', repos: '30 s' }, 'Balle en mousse'),

  /* Nerfs */
  ex('nf_median', 'Glissement du nerf médian', ['nerfs_ms', 'poignet', 'cervical'], 'neuro', 2, 'Bras sur le côté, paume vers le haut. Étendez le poignet en penchant la tête vers le bras, puis fléchissez le poignet en penchant la tête de l’autre côté. Sans douleur.', { series: 2, reps: '10', repos: '30 s' }),
  ex('nf_ulnaire', 'Glissement du nerf ulnaire', ['nerfs_ms', 'coude'], 'neuro', 2, 'Formez un « masque » doigts autour de l’œil, coude vers l’extérieur, puis relâchez. Mouvement doux, sans fourmillement persistant.', { series: 2, reps: '10', repos: '30 s' }),
  ex('nf_sciatique', 'Glissement du nerf sciatique assis', ['nerfs_mi', 'lombaire'], 'neuro', 1, 'Assis au bord de la chaise : tendez le genou en relevant la tête, puis pliez le genou en baissant la tête.', { series: 2, reps: '10', repos: '30 s' }),

  /* Thoracique */
  ex('th_rotation_4p', 'Rotation thoracique à quatre pattes', ['thoracique', 'epaule'], 'mobilite', 1, 'À quatre pattes, une main derrière la tête : tournez le coude vers le plafond en suivant du regard.', { series: 2, reps: '10 par côté', repos: '30 s' }),
  ex('th_open_book', 'Livre ouvert', ['thoracique'], 'mobilite', 1, 'Allongé sur le côté, genoux pliés, bras devant : ouvrez le bras du dessus vers l’arrière, laissez suivre le regard.', { series: 2, reps: '10 par côté', repos: '30 s' }),
  ex('th_extension_rouleau', 'Extension sur rouleau', ['thoracique'], 'mobilite', 2, 'Rouleau sous le haut du dos, mains derrière la tête : laissez le dos s’étendre par-dessus, à plusieurs niveaux.', { series: 2, reps: '8 par niveau', repos: '30 s' }, 'Rouleau ou serviette roulée'),
  ex('th_respiration', 'Respiration costale', ['thoracique', 'abdomen'], 'mobilite', 1, 'Mains sur les côtes, inspirez en écartant les côtes sous les mains, soufflez longuement.', { series: 2, reps: '8 respirations', repos: '30 s' }),

  /* Tronc, lombaire, abdomen */
  ex('lb_chat_vache', 'Chat-vache', ['lombaire', 'thoracique'], 'mobilite', 1, 'À quatre pattes, arrondissez le dos en soufflant, puis creusez doucement en inspirant.', { series: 2, reps: '10', repos: '30 s' }),
  ex('lb_genoux_poitrine', 'Genoux à la poitrine', ['lombaire', 'hanche'], 'etirement', 1, 'Sur le dos, ramenez les deux genoux vers la poitrine et bercez-vous doucement.', { series: 3, duree: '30 s', repos: '15 s' }),
  ex('lb_extension_couche', 'Extension en appui sur les mains', ['lombaire'], 'mobilite', 1, 'À plat ventre, poussez sur les mains en laissant le bassin au sol. À arrêter si la douleur descend dans la jambe.', { series: 3, reps: '10', repos: '30 s' }),
  ex('lb_bascule', 'Bascule du bassin', ['lombaire', 'abdomen'], 'controle', 1, 'Sur le dos, genoux pliés : plaquez le bas du dos au sol en soufflant, relâchez.', { series: 3, reps: '10', repos: '30 s' }),
  ex('tr_bird_dog', 'Bird dog', ['tronc', 'lombaire'], 'controle', 2, 'À quatre pattes, tendez un bras et la jambe opposée sans bouger le bassin. Tenez, changez.', { series: 3, reps: '8 par côté', duree: '5 s', repos: '45 s' }),
  ex('tr_dead_bug', 'Dead bug', ['tronc', 'abdomen', 'lombaire'], 'controle', 2, 'Sur le dos, bras au plafond, genoux à 90° : descendez un bras et la jambe opposée en gardant le dos au sol.', { series: 3, reps: '8 par côté', repos: '45 s' }),
  ex('tr_planche', 'Planche ventrale', ['tronc', 'abdomen'], 'controle', 2, 'Appui sur les avant-bras et les pieds (ou les genoux), corps aligné, sans creuser.', { series: 3, duree: '20 à 40 s', repos: '45 s' }),
  ex('tr_planche_laterale', 'Planche latérale', ['tronc', 'hanche', 'epaule'], 'controle', 2, 'Sur le côté, appui sur l’avant-bras et les genoux (ou les pieds), bassin levé et aligné.', { series: 3, duree: '20 à 30 s par côté', repos: '45 s' }),
  ex('tr_pont', 'Pont fessier', ['lombaire', 'hanche', 'tronc'], 'renforcement', 1, 'Sur le dos, genoux pliés : décollez le bassin en serrant les fessiers, sans creuser le dos.', { series: 3, reps: '12', repos: '45 s' }),
  ex('tr_superman', 'Extension du tronc à plat ventre', ['lombaire', 'tronc'], 'renforcement', 2, 'À plat ventre, front sur les mains : décollez légèrement le buste, regard au sol. Tenez 3 s.', { series: 3, reps: '10', repos: '45 s' }),
  ex('ab_transverse', 'Activation du transverse', ['abdomen', 'pelvien', 'tronc'], 'controle', 1, 'Sur le dos, soufflez en rentrant doucement le bas du ventre, sans bloquer la respiration ni bouger le bassin.', { series: 3, reps: '10', duree: '5 s', repos: '30 s' }),
  ex('pv_contraction', 'Contractions du périnée', ['pelvien'], 'renforcement', 1, 'Serrez et remontez le périnée comme pour retenir un gaz, tenez, puis relâchez complètement deux fois plus longtemps.', { series: 3, reps: '10', duree: '5 s', repos: '30 s' }),

  /* Hanche */
  ex('hc_clamshell', 'Ouverture des genoux couché (clamshell)', ['hanche'], 'renforcement', 1, 'Couché sur le côté, genoux pliés, pieds joints : ouvrez le genou du dessus sans rouler le bassin.', { series: 3, reps: '15', repos: '45 s' }, 'Élastique (facultatif)'),
  ex('hc_abduction', 'Abduction de hanche couché', ['hanche'], 'renforcement', 2, 'Couché sur le côté, jambe du dessus tendue légèrement en arrière : montez-la, pointe du pied vers l’avant.', { series: 3, reps: '12', repos: '45 s' }),
  ex('hc_psoas', 'Étirement du psoas en fente', ['hanche', 'lombaire'], 'etirement', 1, 'Un genou au sol, avancez le bassin en serrant le fessier du côté du genou posé, buste droit.', { series: 3, duree: '30 s par côté', repos: '15 s' }),
  ex('hc_piriforme', 'Étirement du piriforme', ['hanche', 'lombaire'], 'etirement', 1, 'Sur le dos, cheville posée sur le genou opposé : tirez la cuisse du dessous vers la poitrine.', { series: 3, duree: '30 s par côté', repos: '15 s' }),
  ex('hc_squat_chaise', 'Assis-debout', ['hanche', 'genou'], 'renforcement', 1, 'Levez-vous d’une chaise sans les mains, genoux dans l’axe des pieds, puis rasseyez-vous lentement.', { series: 3, reps: '10', repos: '60 s' }, 'Chaise'),
  ex('hc_rotation_4p', 'Rotation de hanche à quatre pattes', ['hanche'], 'mobilite', 1, 'À quatre pattes, faites de grands cercles avec le genou, lentement, dans les deux sens.', { series: 2, reps: '8 par sens', repos: '30 s' }),

  /* Genou */
  ex('gn_quad_isometrie', 'Écrasement du coussin sous le genou', ['genou'], 'renforcement', 1, 'Assis jambe tendue, serviette roulée sous le genou : écrasez-la en contractant la cuisse, pointe du pied vers vous.', { series: 3, reps: '10', duree: '5 s', repos: '30 s' }, 'Serviette'),
  ex('gn_extension_assis', 'Extension du genou assis', ['genou'], 'renforcement', 1, 'Assis, tendez complètement le genou, tenez 2 s, redescendez lentement.', { series: 3, reps: '12', repos: '45 s' }, 'Lest de cheville (facultatif)'),
  ex('gn_squat', 'Squat partiel', ['genou', 'hanche'], 'renforcement', 2, 'Pieds largeur de bassin, descendez comme pour vous asseoir, genoux au-dessus des pieds, jusqu’à la gêne au plus.', { series: 3, reps: '12', repos: '60 s' }),
  ex('gn_step_down', 'Descente de marche contrôlée', ['genou', 'hanche'], 'controle', 3, 'Debout sur une marche, descendez lentement le talon de l’autre jambe vers le sol, genou dans l’axe.', { series: 3, reps: '10', repos: '60 s' }, 'Marche'),
  ex('gn_flexion_talon', 'Glissement du talon', ['genou'], 'mobilite', 1, 'Sur le dos, faites glisser le talon vers les fesses puis tendez à nouveau la jambe.', { series: 3, reps: '15', repos: '30 s' }),
  ex('gn_ischios', 'Étirement des ischio-jambiers', ['genou', 'hanche', 'lombaire'], 'etirement', 1, 'Talon posé sur une chaise, jambe tendue, penchez le buste en avant dos droit.', { series: 3, duree: '30 s', repos: '15 s' }),
  ex('gn_quadriceps', 'Étirement du quadriceps debout', ['genou', 'hanche'], 'etirement', 1, 'Debout, appui sur un mur, attrapez la cheville et ramenez le talon vers la fesse, genoux serrés.', { series: 3, duree: '30 s', repos: '15 s' }),

  /* Cheville et pied */
  ex('ch_alphabet', 'Alphabet avec le pied', ['cheville'], 'mobilite', 1, 'Assis, jambe dans le vide, écrivez l’alphabet en majuscules avec le gros orteil.', { series: 2, reps: '1 alphabet', repos: '30 s' }),
  ex('ch_fente_mur', 'Fente genou au mur', ['cheville', 'genou'], 'mobilite', 1, 'Face au mur, avancez le genou vers le mur sans décoller le talon.', { series: 3, reps: '10', repos: '30 s' }),
  ex('ch_mollets', 'Montées sur pointes', ['cheville', 'genou'], 'renforcement', 2, 'Debout, montez sur la pointe des pieds, tenez 1 s, redescendez lentement. Progresser vers un seul pied.', { series: 3, reps: '15', repos: '60 s' }),
  ex('ch_excentrique_achille', 'Descente excentrique du talon', ['cheville'], 'renforcement', 3, 'Sur une marche, montez sur les deux pieds, puis descendez le talon sous la marche sur un seul pied en 3 s.', { series: 3, reps: '15', repos: '60 s' }, 'Marche'),
  ex('ch_eversion', 'Éversion à l’élastique', ['cheville'], 'renforcement', 2, 'Élastique autour de l’avant-pied, tournez la plante du pied vers l’extérieur, retour lent.', { series: 3, reps: '15', repos: '45 s' }, 'Élastique'),
  ex('ch_unipodal', 'Appui sur un pied', ['cheville', 'genou', 'hanche'], 'proprio', 1, 'Tenez sur un pied près d’un appui. Progression : yeux fermés, puis sur coussin.', { series: 3, duree: '30 s par pied', repos: '30 s' }),
  ex('ch_unipodal_instable', 'Appui sur un pied, surface instable', ['cheville', 'genou'], 'proprio', 3, 'Sur un coussin ou un plateau, gardez l’équilibre en lançant une balle contre un mur.', { series: 3, duree: '30 s par pied', repos: '45 s' }, 'Coussin d’équilibre'),
  ex('ch_serviette', 'Ramasser une serviette avec les orteils', ['cheville'], 'renforcement', 1, 'Assis, ramenez une serviette vers vous en la froissant avec les orteils.', { series: 3, duree: '1 min', repos: '30 s' }, 'Serviette'),

  /* Général */
  ex('gen_marche', 'Marche progressive', ['lombaire', 'hanche', 'genou', 'cheville'], 'cardio', 1, 'Marche à allure confortable, en augmentant la durée de quelques minutes chaque semaine.', { series: 1, duree: '20 min' }),
  ex('gen_velo', 'Vélo d’appartement', ['genou', 'hanche', 'lombaire'], 'cardio', 1, 'Résistance faible, cadence régulière, selle assez haute.', { series: 1, duree: '15 à 20 min' }, 'Vélo'),
];

export const getExercice = (id: string) => EXERCICES.find((e) => e.id === id);
