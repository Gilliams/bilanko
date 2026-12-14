import { CATEGORIES, getItem, type CatalogueItem } from '../data/catalogue';
import { getTemplate } from '../data/templates';
import { anamnese, douleur, objectifs } from '../data/sections';
import { GENERAUX_ESSENTIELS, OUTILS_GENERAUX, OUTILS_PROPRES, ZONES, type ZoneId } from '../data/zones';
import { EXERCICES, type Exercice, type Objectif } from '../data/exercices';
import type { BilanTemplate, BlocProgramme, FieldDef, SectionDef } from '../types';

/** Parcours « bilan par zone » : fonctions pures, testées indépendamment de l'interface. */

export interface Outil {
  id: string;
  nom: string;
  categorie: string;
  objectif: string;
  field: FieldDef;
  fiche?: CatalogueItem;
}

export function getOutil(id: string): Outil | undefined {
  const item = getItem(id);
  if (item) return { id, nom: item.nom, categorie: CATEGORIES[item.categorie], objectif: item.objectif, field: { ...item.field, id }, fiche: item };
  const propre = OUTILS_PROPRES[id];
  return propre && { id, nom: propre.field.label, categorie: 'Mesure', objectif: propre.objectif, field: propre.field };
}

export type Axe = 'general' | 'local' | 'voisine';

export interface GroupeOutils {
  id: string;
  axe: Axe;
  titre: string;
  raison?: string;
  zone?: ZoneId;
  outils: Outil[];
}

const outils = (ids: string[]) => ids.map(getOutil).filter((o): o is Outil => Boolean(o));

/** Zones à explorer autour des zones douloureuses, avec la première raison donnée. */
export function zonesVoisines(zones: ZoneId[]): { zone: ZoneId; raison: string }[] {
  const vues = new Set<ZoneId>(zones);
  const res: { zone: ZoneId; raison: string }[] = [];
  for (const z of zones)
    for (const v of ZONES[z].voisines)
      if (!vues.has(v.zone)) {
        vues.add(v.zone);
        res.push(v);
      }
  return res;
}

/**
 * Outils proposés : général, examen local de chaque zone, puis dépistage des zones voisines.
 * Un outil n'apparaît qu'une fois, dans le premier groupe qui le propose.
 */
export function proposerOutils(zones: ZoneId[]): GroupeOutils[] {
  const vus = new Set<string>();
  const garder = (ids: string[]) => outils(ids.filter((id) => !vus.has(id) && vus.add(id)));
  const groupes: GroupeOutils[] = [{ id: 'general', axe: 'general', titre: 'Pour toute douleur', outils: garder(OUTILS_GENERAUX) }];
  for (const z of zones) groupes.push({ id: `local_${z}`, axe: 'local', zone: z, titre: ZONES[z].label, outils: garder(ZONES[z].outils) });
  for (const v of zonesVoisines(zones)) groupes.push({ id: `voisine_${v.zone}`, axe: 'voisine', zone: v.zone, titre: ZONES[v.zone].label, raison: v.raison, outils: garder(ZONES[v.zone].depistage) });
  return groupes.filter((g) => g.outils.length);
}

/** Sélection de départ : l'essentiel du général et le dépistage rapide de chaque zone douloureuse. */
export function selectionInitiale(zones: ZoneId[]): string[] {
  return [...new Set([...GENERAUX_ESSENTIELS, ...zones.flatMap((z) => ZONES[z].depistage)])];
}

/** Modèles complets qui couvrent les zones choisies. */
export function modelesProposes(zones: ZoneId[]): BilanTemplate[] {
  const ids = [...new Set(zones.flatMap((z) => ZONES[z].modeles))];
  return ids.map((id) => getTemplate(id)).filter((t): t is BilanTemplate => Boolean(t));
}

export interface ChoixBilan {
  nom: string;
  zones: ZoneId[];
  outils: string[];
  /** Modèles dont on reprend les sections d'examen */
  modeles: string[];
}

const SECTIONS_COMMUNES = new Set([anamnese.id, douleur.id, objectifs.id]);

/**
 * Construit le modèle du bilan sur mesure : anamnèse, douleur (avec schéma),
 * une section par groupe d'outils retenus, les sections des modèles choisis, puis diagnostic et objectifs.
 */
export function construireModele(choix: ChoixBilan, id: string): BilanTemplate {
  const retenus = new Set(choix.outils);
  const vus = new Set<string>([...anamnese.fields, ...douleur.fields, ...objectifs.fields].map((f) => f.id));
  const unique = (fields: FieldDef[]) => fields.filter((f) => !vus.has(f.id) && vus.add(f.id));
  const sections: SectionDef[] = [anamnese, douleur];

  for (const g of proposerOutils(choix.zones)) {
    const fields = unique(g.outils.filter((o) => retenus.has(o.id)).map((o) => o.field));
    if (!fields.length) continue;
    const titre = g.axe === 'general' ? 'Évaluation générale' : g.axe === 'local' ? `${g.titre} : examen` : `À explorer : ${g.titre.toLowerCase()}`;
    sections.push({ id: `parcours_${g.id}`, title: titre, fields });
  }
  for (const modeleId of choix.modeles) {
    const t = getTemplate(modeleId);
    for (const s of t?.sections ?? []) {
      if (SECTIONS_COMMUNES.has(s.id)) continue;
      const fields = unique(s.fields.map((f) => structuredClone(f)));
      // Un champ conditionnel dont le déclencheur manque resterait caché : on le garde visible.
      for (const f of fields) if (f.visibleIf && !vus.has(f.visibleIf.field)) delete f.visibleIf;
      if (fields.length) sections.push({ id: `${modeleId}_${s.id}`, title: `${s.title} (${t!.nom})`, fields });
    }
  }
  sections.push(objectifs);
  return {
    id,
    nom: choix.nom,
    specialite: 'musculo-squelettique',
    description: `Bilan sur mesure — ${choix.zones.map((z) => ZONES[z].label).join(', ')}.`,
    sections,
  };
}

/* ------------------------------------------------------------------ */
/* Programme d'exercices                                               */
/* ------------------------------------------------------------------ */

/** Exercices classés : d'abord ceux des zones douloureuses, puis ceux des zones voisines. */
export function exercicesProposes(zones: ZoneId[]): { exercice: Exercice; pertinence: 'zone' | 'voisine' | 'autre' }[] {
  const voisines = new Set(zonesVoisines(zones).map((v) => v.zone));
  const rang = { zone: 0, voisine: 1, autre: 2 } as const;
  return EXERCICES.map((exercice) => ({
    exercice,
    pertinence: exercice.zones.some((z) => zones.includes(z)) ? ('zone' as const) : exercice.zones.some((z) => voisines.has(z)) ? ('voisine' as const) : ('autre' as const),
  })).sort((a, b) => rang[a.pertinence] - rang[b.pertinence] || a.exercice.niveau - b.exercice.niveau);
}

export function filtrerExercices(liste: Exercice[], f: { texte?: string; objectif?: Objectif | ''; zone?: ZoneId | '' }): Exercice[] {
  const t = (f.texte ?? '').trim().toLowerCase();
  return liste.filter((e) => (!f.objectif || e.objectif === f.objectif) && (!f.zone || e.zones.includes(f.zone)) && (!t || `${e.nom} ${e.consignes} ${e.materiel ?? ''}`.toLowerCase().includes(t)));
}

const BLOCS_BASE: { titre: string; objectifs: Objectif[]; nombre: number }[] = [
  { titre: 'Échauffement et mobilité', objectifs: ['mobilite', 'neuro'], nombre: 2 },
  { titre: 'Renforcement et contrôle', objectifs: ['renforcement', 'controle', 'proprio'], nombre: 3 },
  { titre: 'Étirements', objectifs: ['etirement'], nombre: 2 },
];

/**
 * Base de programme proposée à partir des zones : quelques exercices simples par bloc,
 * en commençant par la zone douloureuse puis le niveau le plus facile.
 */
export function programmeDeBase(zones: ZoneId[], uid: () => string): BlocProgramme[] {
  const proposes = exercicesProposes(zones).filter((p) => p.pertinence !== 'autre');
  const pris = new Set<string>();
  return BLOCS_BASE.map((b) => {
    const choisis = proposes.filter((p) => b.objectifs.includes(p.exercice.objectif) && !pris.has(p.exercice.id)).slice(0, b.nombre * Math.max(1, Math.min(zones.length, 2)));
    choisis.forEach((p) => pris.add(p.exercice.id));
    return { id: uid(), titre: b.titre, lignes: choisis.map((p) => ({ id: uid(), exerciceId: p.exercice.id, ...p.exercice.defaut })) };
  }).filter((b) => b.lignes.length);
}

/** Nombre d'exercices cochés sur le nombre prévu, pour une date. */
export function avancement(blocs: BlocProgramme[], coches: string[] = []) {
  const ids = new Set(blocs.flatMap((b) => b.lignes.map((l) => l.id)));
  return { faits: coches.filter((c) => ids.has(c)).length, total: ids.size };
}
