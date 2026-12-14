import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { store, useDB } from '../lib/store';
import { EXERCICES, OBJECTIFS, getExercice, type Exercice, type Objectif } from '../data/exercices';
import { ZONES, ZONES_SCHEMA, type ZoneId } from '../data/zones';
import { exercicesProposes, filtrerExercices, programmeDeBase } from '../lib/parcours';
import type { BlocProgramme, LigneProgramme, Programme } from '../types';

const uid = () => globalThis.crypto.randomUUID().slice(0, 8);

/** Crée un programme pour un patient, prérempli à partir des zones du bilan, et renvoie son identifiant. */
export function creerProgramme(patientId: string, bilanId?: string): string {
  const db = store.get();
  const bilan = bilanId ? db.bilans.find((b) => b.id === bilanId) : undefined;
  const zones = (bilan?.parcours?.zones ?? []) as ZoneId[];
  const nom = zones.length ? `Programme ${zones.map((z) => ZONES[z].label.toLowerCase()).join(' + ')}` : 'Programme d’exercices';
  return store.addProgramme({ patientId, bilanId, nom, zones, frequence: '3 fois par semaine', blocs: zones.length ? programmeDeBase(zones, uid) : [{ id: uid(), titre: 'Exercices', lignes: [] }] }).id;
}

export function Vignette({ exercice, petite }: { exercice?: Exercice; petite?: boolean }) {
  const o = exercice ? OBJECTIFS[exercice.objectif] : { label: 'Exercice libre', couleur: '#868e96' };
  return (
    <span className={`vignette ${petite ? 'is-petite' : ''}`} style={{ ['--tag' as string]: o.couleur }} title={o.label}>
      {o.label.slice(0, 2)}
    </span>
  );
}

export function ProgrammeEditor() {
  const { id } = useParams();
  const db = useDB();
  const nav = useNavigate();
  const pr = db.programmes.find((p) => p.id === id);
  const patient = pr && db.patients.find((p) => p.id === pr.patientId);
  const [blocActif, setBlocActif] = useState<string | null>(null);
  const [texte, setTexte] = useState('');
  const [objectif, setObjectif] = useState<Objectif | ''>('');
  const [zone, setZone] = useState<ZoneId | ''>('');
  const [ouverte, setOuverte] = useState<string | null>(null);

  const zones = (pr?.zones ?? []) as ZoneId[];
  const classes = useMemo(() => exercicesProposes(zones), [zones]);
  const pertinence = useMemo(() => new Map(classes.map((c) => [c.exercice.id, c.pertinence])), [classes]);
  const liste = useMemo(() => filtrerExercices(classes.map((c) => c.exercice), { texte, objectif, zone }), [classes, texte, objectif, zone]);

  if (!pr || !patient) return <div className="page">Programme introuvable.</div>;

  const maj = (patch: Partial<Programme>) => store.updateProgramme(pr.id, patch);
  const majBlocs = (f: (blocs: BlocProgramme[]) => BlocProgramme[]) => maj({ blocs: f(structuredClone(pr.blocs)) });
  const cible = pr.blocs.find((b) => b.id === blocActif) ?? pr.blocs[pr.blocs.length - 1];
  const dejaPris = new Set(pr.blocs.flatMap((b) => b.lignes.map((l) => l.exerciceId)));

  const ajouter = (e: Exercice) => {
    if (!cible) {
      maj({ blocs: [{ id: uid(), titre: 'Exercices', lignes: [{ id: uid(), exerciceId: e.id, ...e.defaut }] }] });
      return;
    }
    majBlocs((bs) => bs.map((b) => (b.id === cible.id ? { ...b, lignes: [...b.lignes, { id: uid(), exerciceId: e.id, ...e.defaut }] } : b)));
  };
  const majLigne = (ligneId: string, patch: Partial<LigneProgramme>) => majBlocs((bs) => bs.map((b) => ({ ...b, lignes: b.lignes.map((l) => (l.id === ligneId ? { ...l, ...patch } : l)) })));
  const retirerLigne = (ligneId: string) => majBlocs((bs) => bs.map((b) => ({ ...b, lignes: b.lignes.filter((l) => l.id !== ligneId) })));
  const deplacer = (blocId: string, i: number, delta: number) =>
    majBlocs((bs) =>
      bs.map((b) => {
        if (b.id !== blocId || i + delta < 0 || i + delta >= b.lignes.length) return b;
        const lignes = [...b.lignes];
        [lignes[i], lignes[i + delta]] = [lignes[i + delta], lignes[i]];
        return { ...b, lignes };
      }),
    );
  const nbExercices = pr.blocs.reduce((n, b) => n + b.lignes.length, 0);

  return (
    <div className="page programme">
      <header className="page-head">
        <div>
          <Link className="back" to={`/patients/${patient.id}`}>
            ← {patient.prenom} {patient.nom}
          </Link>
          <input className="programme-nom" value={pr.nom} aria-label="Nom du programme" onChange={(e) => maj({ nom: e.target.value })} />
          <p className="muted">
            {nbExercices} exercice(s){zones.length ? ` · ${zones.map((z) => ZONES[z].label).join(', ')}` : ''}
          </p>
        </div>
        <div className="toolbar">
          <Link className="btn btn-primary" to={`/programmes/${pr.id}/patient`}>
            Vue patient et suivi
          </Link>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              if (confirm('Supprimer ce programme ?')) {
                store.deleteProgramme(pr.id);
                nav(`/patients/${patient.id}`);
              }
            }}
          >
            Supprimer
          </button>
        </div>
      </header>

      <div className="programme-grille">
        <div className="pile">
          <section className="card programme-infos">
            <label className="field">
              <span className="field-label">Fréquence</span>
              <input className="input" value={pr.frequence ?? ''} placeholder="ex. 3 fois par semaine" onChange={(e) => maj({ frequence: e.target.value })} />
            </label>
            <label className="field span-2">
              <span className="field-label">Consignes pour le patient</span>
              <textarea className="input" rows={2} value={pr.consignes ?? ''} placeholder="ex. Ne pas dépasser une douleur de 3/10 pendant les exercices." onChange={(e) => maj({ consignes: e.target.value })} />
            </label>
          </section>

          {pr.blocs.map((b, bi) => (
            <section key={b.id} className={`card programme-bloc ${cible?.id === b.id ? 'is-cible' : ''}`} onClick={() => setBlocActif(b.id)}>
              <div className="programme-bloc-tete">
                <span className="programme-bloc-lettre">{String.fromCharCode(65 + bi)}</span>
                <input className="programme-bloc-titre" value={b.titre} aria-label="Titre du bloc" onChange={(e) => majBlocs((bs) => bs.map((x) => (x.id === b.id ? { ...x, titre: e.target.value } : x)))} />
                {cible?.id === b.id && <small className="programme-cible">Les ajouts vont ici</small>}
                <button
                  type="button"
                  className="btn-icone"
                  aria-label="Supprimer le bloc"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!b.lignes.length || confirm(`Supprimer le bloc « ${b.titre} » et ses exercices ?`)) majBlocs((bs) => bs.filter((x) => x.id !== b.id));
                  }}
                >
                  ✕
                </button>
              </div>
              {!b.lignes.length && <p className="muted">Ajoutez des exercices depuis la bibliothèque à droite.</p>}
              <ol className="programme-lignes">
                {b.lignes.map((l, i) => {
                  const e = getExercice(l.exerciceId);
                  const ouvert = ouverte === l.id;
                  return (
                    <li key={l.id} className="programme-ligne">
                      <div className="programme-ligne-tete">
                        <span className="programme-num">
                          {String.fromCharCode(65 + bi)}
                          {i + 1}
                        </span>
                        <Vignette exercice={e} petite />
                        <div className="programme-ligne-nom">
                          <strong>{l.nom || e?.nom || 'Exercice'}</strong>
                          <small>
                            {[`${l.series} × ${l.reps || l.duree || '—'}`, l.reps && l.duree, l.charge, l.repos && `repos ${l.repos}`].filter(Boolean).join(' · ')}
                          </small>
                        </div>
                        <button type="button" className="btn btn-small btn-ghost" onClick={() => setOuverte(ouvert ? null : l.id)}>
                          {ouvert ? 'Fermer' : 'Modifier'}
                        </button>
                        <button type="button" className="btn-icone" aria-label="Monter" disabled={i === 0} onClick={() => deplacer(b.id, i, -1)}>
                          ↑
                        </button>
                        <button type="button" className="btn-icone" aria-label="Descendre" disabled={i === b.lignes.length - 1} onClick={() => deplacer(b.id, i, 1)}>
                          ↓
                        </button>
                        <button type="button" className="btn-icone" aria-label="Retirer" onClick={() => retirerLigne(l.id)}>
                          ✕
                        </button>
                      </div>
                      {ouvert && (
                        <div className="programme-prescription">
                          <label>
                            <span>Séries</span>
                            <input className="input" type="number" min={1} value={l.series} onChange={(ev) => majLigne(l.id, { series: Math.max(1, Number(ev.target.value) || 1) })} />
                          </label>
                          <label>
                            <span>Répétitions</span>
                            <input className="input" value={l.reps ?? ''} placeholder="ex. 12" onChange={(ev) => majLigne(l.id, { reps: ev.target.value })} />
                          </label>
                          <label>
                            <span>Durée / maintien</span>
                            <input className="input" value={l.duree ?? ''} placeholder="ex. 30 s" onChange={(ev) => majLigne(l.id, { duree: ev.target.value })} />
                          </label>
                          <label>
                            <span>Charge</span>
                            <input className="input" value={l.charge ?? ''} placeholder="ex. élastique rouge" onChange={(ev) => majLigne(l.id, { charge: ev.target.value })} />
                          </label>
                          <label>
                            <span>Repos</span>
                            <input className="input" value={l.repos ?? ''} placeholder="ex. 45 s" onChange={(ev) => majLigne(l.id, { repos: ev.target.value })} />
                          </label>
                          <label className="span-2">
                            <span>Lien vidéo</span>
                            <input className="input" value={l.video ?? ''} placeholder="https://…" onChange={(ev) => majLigne(l.id, { video: ev.target.value })} />
                          </label>
                          <label className="span-all">
                            <span>Note pour le patient</span>
                            <textarea className="input" rows={2} value={l.notes ?? ''} placeholder={e?.consignes} onChange={(ev) => majLigne(l.id, { notes: ev.target.value })} />
                          </label>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
          <button type="button" className="btn btn-ghost" onClick={() => {
            const nouveau = { id: uid(), titre: `Bloc ${String.fromCharCode(65 + pr.blocs.length)}`, lignes: [] };
            maj({ blocs: [...pr.blocs, nouveau] });
            setBlocActif(nouveau.id);
          }}>
            + Ajouter un bloc
          </button>
        </div>

        <aside className="card programme-biblio">
          <h2>Bibliothèque d’exercices</h2>
          <input className="input" placeholder="Rechercher" value={texte} onChange={(e) => setTexte(e.target.value)} />
          <div className="chips">
            <button type="button" className={`chip ${objectif === '' ? 'is-on' : ''}`} onClick={() => setObjectif('')}>
              Tous
            </button>
            {(Object.keys(OBJECTIFS) as Objectif[]).map((o) => (
              <button key={o} type="button" className={`chip ${objectif === o ? 'is-on' : ''}`} onClick={() => setObjectif(o)}>
                {OBJECTIFS[o].label}
              </button>
            ))}
          </div>
          <select className="input" value={zone} onChange={(e) => setZone(e.target.value as ZoneId | '')} aria-label="Zone">
            <option value="">Toutes les zones</option>
            {[...ZONES_SCHEMA, ZONES.tronc, ZONES.nerfs_ms, ZONES.nerfs_mi, ZONES.pelvien].map((z) => (
              <option key={z.id} value={z.id}>
                {z.label}
              </option>
            ))}
          </select>
          <small>
            {liste.length} sur {EXERCICES.length} · ajout dans « {cible?.titre ?? 'nouveau bloc'} »
          </small>
          <ul className="programme-biblio-liste">
            {liste.map((e) => (
              <li key={e.id}>
                <Vignette exercice={e} />
                <div>
                  <strong>{e.nom}</strong>
                  <small>
                    {OBJECTIFS[e.objectif].label} · niveau {e.niveau}
                    {e.materiel ? ` · ${e.materiel}` : ''}
                  </small>
                  {pertinence.get(e.id) === 'zone' && <span className="item-tag">Zone douloureuse</span>}
                  {pertinence.get(e.id) === 'voisine' && <span className="item-tag is-voisine">Zone liée</span>}
                </div>
                <button type="button" className="btn btn-small btn-ghost" onClick={() => ajouter(e)}>
                  {dejaPris.has(e.id) ? '+ encore' : '+ Ajouter'}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
