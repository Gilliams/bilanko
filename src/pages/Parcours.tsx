import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatAge, store, useDB } from '../lib/store';
import { normaliser } from '../data/catalogue';
import { ZONES, type ZoneId } from '../data/zones';
import { construireModele, modelesProposes, proposerOutils, selectionInitiale, type GroupeOutils, type Outil } from '../lib/parcours';
import { PatientForm } from '../components/PatientForm';
import { ZonePicker, dessinDesLocalisations, type Localisation } from '../components/ZonePicker';

type Etape = 'patient' | 'douleurs' | 'outils' | 'recap';

const ETAPES: { id: Etape; label: string }[] = [
  { id: 'patient', label: '1. Patient' },
  { id: 'douleurs', label: '2. Douleurs' },
  { id: 'outils', label: '3. Outils du bilan' },
  { id: 'recap', label: '4. Récapitulatif' },
];

const AXES: Record<GroupeOutils['axe'], string> = { general: 'Général', local: 'Zone douloureuse', voisine: 'À explorer autour' };

export function Parcours() {
  const db = useDB();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const depart = params.get('patient');
  const [etape, setEtape] = useState<Etape>(depart ? 'douleurs' : 'patient');
  const [patientId, setPatientId] = useState<string | null>(depart);
  const [nouveau, setNouveau] = useState(false);
  const [q, setQ] = useState('');
  const [localisations, setLocalisations] = useState<Localisation[]>([]);
  const [outils, setOutils] = useState<Set<string>>(new Set());
  const [modeles, setModeles] = useState<Set<string>>(new Set());
  const [nom, setNom] = useState('');

  const patient = db.patients.find((p) => p.id === patientId);
  const zones = useMemo(() => [...new Set(localisations.map((l) => l.zone))] as ZoneId[], [localisations]);
  const groupes = useMemo(() => proposerOutils(zones), [zones]);
  const proposes = useMemo(() => modelesProposes(zones), [zones]);
  const nomParDefaut = `Bilan ${zones.map((z) => ZONES[z].label.toLowerCase()).join(' + ')}${patient ? ` — ${patient.prenom} ${patient.nom}` : ''}`;
  const apercu = useMemo(() => construireModele({ nom: nom || nomParDefaut, zones, outils: [...outils], modeles: [...modeles] }, 'apercu'), [nom, nomParDefaut, zones, outils, modeles]);
  const nbChamps = apercu.sections.reduce((n, s) => n + s.fields.length, 0);

  const patientsListe = db.patients.filter((p) => !p.archiveLe && normaliser(`${p.prenom} ${p.nom}`).includes(normaliser(q)));

  const allerAuxOutils = () => {
    // Présélection au premier passage, puis on garde les choix de la praticienne.
    setOutils((s) => (s.size ? s : new Set(selectionInitiale(zones))));
    setEtape('outils');
  };
  const basculer = (id: string) => setOutils((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  });
  const basculerGroupe = (g: GroupeOutils, tous: boolean) => setOutils((s) => {
    const n = new Set(s);
    g.outils.forEach((o) => (tous ? n.add(o.id) : n.delete(o.id)));
    return n;
  });

  const creer = () => {
    if (!patient) return;
    const modele = construireModele({ nom: nom.trim() || nomParDefaut, zones, outils: [...outils], modeles: [...modeles] }, `parcours_${globalThis.crypto.randomUUID().slice(0, 8)}`);
    store.addModele(modele);
    const bilan = store.addBilan(patient.id, modele.id, 'initial');
    store.updateBilan(bilan.id, {
      parcours: { localisations: localisations.map((l) => l.label), zones },
      values: { ...bilan.values, schema: dessinDesLocalisations(localisations) },
    });
    nav(`/bilans/${bilan.id}`);
  };

  const accessible = (e: Etape) => e === 'patient' || (Boolean(patient) && (e === 'douleurs' || zones.length > 0));

  return (
    <div className="page parcours">
      <header className="page-head">
        <div>
          <h1>Bilan par zone</h1>
          <p className="muted">Indiquez les douleurs : l’application propose des tests, mesures et questionnaires pour la zone et les régions liées. Vous gardez ceux qui vous intéressent.</p>
        </div>
        {patient && (
          <div className="parcours-patient">
            <strong>
              {patient.prenom} {patient.nom}
            </strong>
            <small>{patient.dateNaissance ? formatAge(patient.dateNaissance) : ''}</small>
          </div>
        )}
      </header>

      <nav className="parcours-etapes" aria-label="Étapes">
        {ETAPES.map((e) => (
          <button key={e.id} type="button" className={`parcours-etape ${etape === e.id ? 'is-active' : ''}`} disabled={!accessible(e.id)} onClick={() => (e.id === 'outils' ? allerAuxOutils() : setEtape(e.id))}>
            {e.label}
          </button>
        ))}
      </nav>

      {etape === 'patient' && (
        <section className="card">
          {nouveau ? (
            <>
              <h2>Nouveau patient</h2>
              <PatientForm
                submitLabel="Créer et continuer"
                onCancel={() => setNouveau(false)}
                onSubmit={(d) => {
                  const p = store.addPatient(d);
                  setPatientId(p.id);
                  setNouveau(false);
                  setEtape('douleurs');
                }}
              />
            </>
          ) : (
            <>
              <div className="head-row">
                <h2>Pour quel patient ?</h2>
                <button type="button" className="btn btn-primary" onClick={() => setNouveau(true)}>
                  + Nouveau patient
                </button>
              </div>
              <input className="input" placeholder="Rechercher un patient" value={q} onChange={(e) => setQ(e.target.value)} />
              <ul className="parcours-patients">
                {patientsListe.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={`parcours-patient-choix ${p.id === patientId ? 'is-on' : ''}`}
                      onClick={() => {
                        setPatientId(p.id);
                        setEtape('douleurs');
                      }}
                    >
                      <span className="avatar">{`${p.prenom[0] ?? ''}${p.nom[0] ?? ''}`.toUpperCase()}</span>
                      <span>
                        <strong>
                          {p.prenom} {p.nom}
                        </strong>
                        <small>
                          {p.dateNaissance ? formatAge(p.dateNaissance) : ''}
                          {p.motifPrescription ? ` · ${p.motifPrescription}` : ''}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
                {!patientsListe.length && <p className="muted">Aucun patient trouvé.</p>}
              </ul>
            </>
          )}
        </section>
      )}

      {etape === 'douleurs' && (
        <section className="card">
          <h2>Où le patient a-t-il mal ?</h2>
          <p className="muted">Choisissez la sensation, puis cliquez sur le schéma. Les points seront repris dans le schéma corporel du bilan.</p>
          <ZonePicker valeur={localisations} onChange={setLocalisations} />
          {zones.length > 0 && (
            <div className="parcours-zones">
              <span className="field-label">Zones à examiner</span>
              <div className="chips">
                {zones.map((z) => (
                  <span key={z} className="chip is-on">
                    {ZONES[z].label}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="parcours-pied">
            <button type="button" className="btn btn-ghost" onClick={() => setEtape('patient')}>
              Retour
            </button>
            <button type="button" className="btn btn-primary" disabled={!zones.length} onClick={allerAuxOutils}>
              Voir les outils proposés
            </button>
          </div>
        </section>
      )}

      {etape === 'outils' && (
        <div className="parcours-outils">
          <div className="pile">
            {groupes.map((g) => (
              <GroupeCarte key={g.id} groupe={g} choisis={outils} onBasculer={basculer} onTout={(t) => basculerGroupe(g, t)} />
            ))}
          </div>
          <aside className="parcours-resume card">
            <h2>Votre bilan</h2>
            <p className="parcours-compte">
              <strong>{outils.size}</strong> outil(s) choisi(s)
            </p>
            {proposes.length > 0 && (
              <>
                <h3>Modèles complets</h3>
                <p className="muted">Ajoutez toutes les sections d’examen d’un modèle existant.</p>
                {proposes.map((t) => (
                  <label key={t.id} className="parcours-modele">
                    <input
                      type="checkbox"
                      checked={modeles.has(t.id)}
                      onChange={() =>
                        setModeles((s) => {
                          const n = new Set(s);
                          if (n.has(t.id)) n.delete(t.id);
                          else n.add(t.id);
                          return n;
                        })
                      }
                    />
                    <span>
                      <strong>{t.nom}</strong>
                      <small>{t.description}</small>
                    </span>
                  </label>
                ))}
              </>
            )}
            <button type="button" className="btn btn-primary" onClick={() => setEtape('recap')}>
              Récapitulatif
            </button>
          </aside>
        </div>
      )}

      {etape === 'recap' && (
        <section className="card">
          <h2>Récapitulatif</h2>
          <label className="field">
            <span className="field-label">Nom du bilan</span>
            <input className="input" value={nom} placeholder={nomParDefaut} onChange={(e) => setNom(e.target.value)} />
          </label>
          <p className="muted">
            {apercu.sections.length} sections, {nbChamps} champs. Le bilan reste modifiable : vous pourrez ajouter des items de la bibliothèque pendant la saisie, et le modèle est enregistré dans vos modèles pour le réutiliser.
          </p>
          <ol className="parcours-sections">
            {apercu.sections.map((s) => (
              <li key={s.id}>
                <strong>{s.title}</strong>
                <small>{s.fields.filter((f) => f.type !== 'titre').map((f) => f.label).join(' · ')}</small>
              </li>
            ))}
          </ol>
          <div className="parcours-pied">
            <button type="button" className="btn btn-ghost" onClick={() => setEtape('outils')}>
              Modifier les outils
            </button>
            <button type="button" className="btn btn-primary" onClick={creer}>
              Créer le bilan et commencer la saisie
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function GroupeCarte({ groupe: g, choisis, onBasculer, onTout }: { groupe: GroupeOutils; choisis: Set<string>; onBasculer: (id: string) => void; onTout: (tous: boolean) => void }) {
  const n = g.outils.filter((o) => choisis.has(o.id)).length;
  return (
    <section className={`card parcours-groupe is-${g.axe}`}>
      <div className="parcours-groupe-tete">
        <div>
          <span className="parcours-axe">{AXES[g.axe]}</span>
          <h2>{g.titre}</h2>
          {g.raison && <p className="muted">{g.raison}</p>}
        </div>
        <div className="parcours-groupe-actions">
          <small>
            {n}/{g.outils.length}
          </small>
          <button type="button" className="btn btn-small btn-ghost" onClick={() => onTout(n < g.outils.length)}>
            {n < g.outils.length ? 'Tout cocher' : 'Tout décocher'}
          </button>
        </div>
      </div>
      <ul className="parcours-liste">
        {g.outils.map((o) => (
          <OutilLigne key={o.id} outil={o} coche={choisis.has(o.id)} onBasculer={() => onBasculer(o.id)} />
        ))}
      </ul>
    </section>
  );
}

function OutilLigne({ outil: o, coche, onBasculer }: { outil: Outil; coche: boolean; onBasculer: () => void }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <li className={coche ? 'is-on' : ''}>
      <label className="parcours-outil">
        <input type="checkbox" checked={coche} onChange={onBasculer} />
        <span>
          <strong>{o.nom}</strong>
          <small>{o.objectif}</small>
        </span>
        <span className="item-tag">{o.categorie}</span>
      </label>
      {o.fiche && (
        <button type="button" className="lien-discret" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert}>
          {ouvert ? 'Masquer' : 'Comment faire'}
        </button>
      )}
      {ouvert && o.fiche && (
        <div className="parcours-fiche">
          <p>
            <strong>Réalisation.</strong> {o.fiche.realisation}
          </p>
          <p>
            <strong>Interprétation.</strong> {o.fiche.interpretation}
          </p>
        </div>
      )}
    </li>
  );
}
