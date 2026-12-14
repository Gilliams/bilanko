import { describe, expect, it } from 'vitest';
import { ZONES, zoneDuLibelle, type ZoneId } from '../data/zones';
import { EXERCICES } from '../data/exercices';
import { TEMPLATES } from '../data/templates';
import { avancement, construireModele, exercicesProposes, getOutil, modelesProposes, programmeDeBase, proposerOutils, selectionInitiale, zonesVoisines } from './parcours';
import { problemes } from './modeles';

describe('zones du parcours', () => {
  it('ne référence que des outils, modèles et zones qui existent', () => {
    for (const z of Object.values(ZONES)) {
      for (const id of [...z.outils, ...z.depistage]) expect(getOutil(id), `${z.id} → ${id}`).toBeDefined();
      for (const id of z.modeles) expect(TEMPLATES.some((t) => t.id === id), `${z.id} → ${id}`).toBe(true);
      for (const v of z.voisines) expect(ZONES[v.zone]).toBeDefined();
    }
    for (const e of EXERCICES) for (const z of e.zones) expect(ZONES[z], e.id).toBeDefined();
  });

  it('identifiants d’exercices uniques', () => {
    expect(new Set(EXERCICES.map((e) => e.id)).size).toBe(EXERCICES.length);
  });

  it('retrouve la zone depuis le libellé du schéma corporel', () => {
    expect(zoneDuLibelle('épaule droite')).toBe('epaule');
    expect(zoneDuLibelle('nuque')).toBe('cervical');
    expect(zoneDuLibelle('région lombaire')).toBe('lombaire');
    expect(zoneDuLibelle('fesse gauche')).toBe('hanche');
    expect(zoneDuLibelle('mollet droit')).toBe('cheville');
  });
});

describe('proposition d’outils', () => {
  it('pour l’épaule, explore cervicales, nerfs, dos, tronc et coude', () => {
    const voisines = zonesVoisines(['epaule']).map((v) => v.zone);
    expect(voisines).toEqual(['cervical', 'nerfs_ms', 'thoracique', 'tronc', 'coude']);
    const groupes = proposerOutils(['epaule']);
    expect(groupes[0].axe).toBe('general');
    expect(groupes[1]).toMatchObject({ axe: 'local', zone: 'epaule' });
    expect(groupes.find((g) => g.zone === 'cervical')?.outils.map((o) => o.id)).toContain('spurling');
  });

  it('ne propose pas deux fois le même outil', () => {
    const ids = proposerOutils(['epaule', 'cervical', 'lombaire', 'hanche']).flatMap((g) => g.outils.map((o) => o.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('une zone douloureuse n’est pas reproposée comme voisine', () => {
    expect(zonesVoisines(['epaule', 'cervical']).map((v) => v.zone)).not.toContain('cervical');
  });

  it('présélectionne l’essentiel', () => {
    expect(selectionInitiale(['epaule'])).toEqual(expect.arrayContaining(['en', 'hawkins', 'amp_epaule_re']));
  });

  it('propose le modèle de la zone', () => {
    expect(modelesProposes(['genou']).map((t) => t.id)).toEqual(['msk-genou', 'msk-lca']);
  });
});

describe('construction du bilan sur mesure', () => {
  const zones: ZoneId[] = ['epaule'];
  it('garde l’ordre des groupes et seulement les outils choisis', () => {
    const t = construireModele({ nom: 'Test', zones, outils: ['en', 'hawkins', 'spurling', 'amp_epaule_re'], modeles: [] }, 'm1');
    expect(t.sections.map((s) => s.title)).toEqual(['Anamnèse', 'Douleur', 'Évaluation générale', 'Épaule : examen', 'À explorer : cervicales', 'Diagnostic kiné & objectifs']);
    expect(t.sections[3].fields.map((f) => f.id)).toEqual(['amp_epaule_re', 'hawkins']);
    expect(problemes(t)).toEqual([]);
  });

  it('ajoute les sections d’un modèle sans doublon de champ', () => {
    const t = construireModele({ nom: 'Test', zones, outils: ['hawkins'], modeles: ['msk-epaule'] }, 'm2');
    const ids = t.sections.flatMap((s) => s.fields.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(t.sections.length).toBeGreaterThan(4);
    expect(problemes(t)).toEqual([]);
  });
});

describe('programme d’exercices', () => {
  it('classe d’abord les exercices de la zone', () => {
    const liste = exercicesProposes(['cheville']);
    expect(liste[0].exercice.zones).toContain('cheville');
  });

  it('prépare une base en trois blocs', () => {
    let n = 0;
    const blocs = programmeDeBase(['epaule'], () => `id${n++}`);
    expect(blocs.map((b) => b.titre)).toEqual(['Échauffement et mobilité', 'Renforcement et contrôle', 'Étirements']);
    expect(blocs[1].lignes.length).toBe(3);
    expect(avancement(blocs, [blocs[0].lignes[0].id, 'inconnu'])).toEqual({ faits: 1, total: blocs.flatMap((b) => b.lignes).length });
  });
});
