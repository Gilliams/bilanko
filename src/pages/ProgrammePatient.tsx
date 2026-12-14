import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatDate, store, useDB } from '../lib/store';
import { getExercice } from '../data/exercices';
import { avancement } from '../lib/parcours';
import { Vignette } from './ProgrammeEditor';

const aujourdhui = () => new Date().toLocaleDateString('sv'); // aaaa-mm-jj en heure locale

/** Ce que voit le patient : les exercices du jour à cocher, et l'historique des séances. */
export function ProgrammePatient() {
  const { id } = useParams();
  const db = useDB();
  const pr = db.programmes.find((p) => p.id === id);
  const patient = pr && db.patients.find((p) => p.id === pr.patientId);
  const [date, setDate] = useState(aujourdhui());
  if (!pr || !patient) return <div className="page">Programme introuvable.</div>;

  const coches = pr.realise[date] ?? [];
  const jour = avancement(pr.blocs, coches);
  const historique = Object.entries(pr.realise)
    .map(([d, c]) => ({ date: d, ...avancement(pr.blocs, c) }))
    .filter((h) => h.faits > 0)
    .sort((a, b) => b.date.localeCompare(a.date));
  const cabinet = db.cabinet;

  return (
    <div className="page programme-patient">
      <header className="page-head no-print">
        <Link className="back" to={`/programmes/${pr.id}`}>
          ← Modifier le programme
        </Link>
        <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
          Imprimer
        </button>
      </header>

      <section className="card pp-entete">
        <div>
          <h1>{pr.nom}</h1>
          <p className="muted">
            {patient.prenom} {patient.nom}
            {pr.frequence ? ` · ${pr.frequence}` : ''}
          </p>
          {pr.consignes && <p className="pp-consignes">{pr.consignes}</p>}
        </div>
        {(cabinet.praticien || cabinet.nom) && <small>{[cabinet.praticien, cabinet.nom, cabinet.telephone].filter(Boolean).join(' · ')}</small>}
      </section>

      <section className="card pp-jour no-print">
        <label>
          <span className="field-label">Séance du</span>
          <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value || aujourdhui())} />
        </label>
        <div className="progress pp-progress" title={`${jour.faits} sur ${jour.total}`}>
          <span style={{ width: `${jour.total ? (jour.faits / jour.total) * 100 : 0}%` }} />
        </div>
        <strong>
          {jour.faits}/{jour.total} exercices faits
        </strong>
      </section>

      {pr.blocs.map((b, bi) => (
        <section key={b.id} className="card pp-bloc">
          <h2>
            {String.fromCharCode(65 + bi)}. {b.titre}
          </h2>
          <ol className="pp-lignes">
            {b.lignes.map((l, i) => {
              const e = getExercice(l.exerciceId);
              const fait = coches.includes(l.id);
              return (
                <li key={l.id} className={fait ? 'is-fait' : ''}>
                  <button type="button" className="pp-coche no-print" aria-pressed={fait} aria-label={fait ? 'Marquer comme non fait' : 'Marquer comme fait'} onClick={() => store.toggleRealise(pr.id, date, l.id)}>
                    {fait ? '✓' : ''}
                  </button>
                  <Vignette exercice={e} />
                  <div className="pp-texte">
                    <strong>
                      {String.fromCharCode(65 + bi)}
                      {i + 1}. {l.nom || e?.nom}
                    </strong>
                    <div className="pp-dosage">
                      <span>{l.series} série(s)</span>
                      {l.reps && <span>{l.reps} répétitions</span>}
                      {l.duree && <span>{l.duree}</span>}
                      {l.charge && <span>{l.charge}</span>}
                      {l.repos && <span>repos {l.repos}</span>}
                    </div>
                    <p>{l.notes || e?.consignes}</p>
                    {e?.materiel && <small>Matériel : {e.materiel}</small>}
                    {l.video && (
                      <a href={l.video} target="_blank" rel="noreferrer">
                        Voir la vidéo
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <section className="card no-print">
        <h2>Séances réalisées</h2>
        {!historique.length ? (
          <p className="muted">Aucune séance cochée pour l’instant.</p>
        ) : (
          <ul className="pp-historique">
            {historique.map((h) => (
              <li key={h.date}>
                <button type="button" className="lien-discret" onClick={() => setDate(h.date)}>
                  {formatDate(h.date)}
                </button>
                <div className="progress">
                  <span style={{ width: `${(h.faits / h.total) * 100}%` }} />
                </div>
                <small>
                  {h.faits}/{h.total}
                </small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
