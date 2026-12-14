import { useRef, useState, type PointerEvent } from 'react';
import { getFond } from '../data/fonds';
import { SENSATIONS, getSensation } from '../lib/dessin';
import { ZONES_SCHEMA, zoneDuLibelle, type ZoneId } from '../data/zones';

/** Endroit douloureux indiqué sur le schéma : libellé de la région, point cliqué, sensation. */
export interface Localisation {
  id: string;
  label: string;
  zone: ZoneId;
  x?: number;
  y?: number;
  sensation: string;
  intensite: number | null;
}

interface Props {
  valeur: Localisation[];
  onChange: (v: Localisation[]) => void;
}

const corps = getFond('corps');
const uid = () => globalThis.crypto.randomUUID().slice(0, 8);

/** Silhouette face / dos : un clic marque la région, le parcours en déduit la zone à examiner. */
export function ZonePicker({ valeur, onChange }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const [survol, setSurvol] = useState<{ x: number; y: number; label: string } | null>(null);
  const [sensation, setSensation] = useState('vive');
  const [intensite, setIntensite] = useState<number | null>(6);

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const s = svg.current;
    const ctm = s?.getScreenCTM();
    if (!s || !ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const label = corps.zoneDe(p.x, p.y);
    return label && zoneDuLibelle(label) ? { x: p.x, y: p.y, label } : null;
  };

  const ajouter = (l: Omit<Localisation, 'id' | 'sensation' | 'intensite'>) => onChange([...valeur, { ...l, id: uid(), sensation, intensite }]);

  return (
    <div className="zp">
      <div className="zp-outils">
        <div>
          <span className="field-label">Sensation</span>
          <div className="chips">
            {SENSATIONS.filter((s) => s.cotable).map((s) => (
              <button key={s.id} type="button" className={`chip ${sensation === s.id ? 'is-on' : ''}`} onClick={() => setSensation(s.id)}>
                <span className="dot" style={{ background: s.couleur }} /> {s.label}
              </button>
            ))}
          </div>
        </div>
        <label className="zp-intensite">
          <span className="field-label">Intensité {intensite ?? '—'}/10</span>
          <input type="range" min={0} max={10} value={intensite ?? 0} onChange={(e) => setIntensite(Number(e.target.value))} />
        </label>
      </div>

      <div className="zp-corps">
        <svg
          ref={svg}
          viewBox={`0 0 ${corps.largeur} ${corps.hauteur}`}
          role="img"
          aria-label="Schéma corporel : cliquez sur une région douloureuse"
          onPointerMove={(e) => setSurvol(point(e))}
          onPointerLeave={() => setSurvol(null)}
          onClick={(e) => {
            const p = point(e as unknown as PointerEvent<SVGSVGElement>);
            if (p) ajouter({ label: p.label, zone: zoneDuLibelle(p.label)!, x: p.x, y: p.y });
          }}
        >
          <g className="zp-silhouette">
            {corps.formes.map((f, i) => (
              <path key={i} d={f.d} />
            ))}
          </g>
          <g className="zp-details">
            {corps.details.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          {corps.reperes.map((r) => (
            <text key={`${r.x}-${r.texte}`} x={r.x} y={r.y} className={r.discret ? 'zp-repere is-discret' : 'zp-repere'}>
              {r.texte}
            </text>
          ))}
          {valeur.map((l, i) =>
            l.x === undefined ? null : (
              <g key={l.id} className="zp-marque">
                <circle cx={l.x} cy={l.y} r={11} fill={getSensation(l.sensation).couleur} />
                <text x={l.x} y={l.y! + 4}>
                  {i + 1}
                </text>
              </g>
            ),
          )}
          {survol && (
            <g className="zp-survol" pointerEvents="none">
              <circle cx={survol.x} cy={survol.y} r={9} />
              <text x={survol.x} y={survol.y - 16}>
                {survol.label}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="zp-liste">
        <span className="field-label">Ou choisissez une zone</span>
        <div className="chips">
          {ZONES_SCHEMA.map((z) => (
            <button key={z.id} type="button" className="chip" onClick={() => ajouter({ label: z.label.toLowerCase(), zone: z.id })}>
              + {z.label}
            </button>
          ))}
        </div>
        {valeur.length > 0 && (
          <ol className="zp-points">
            {valeur.map((l, i) => (
              <li key={l.id}>
                <span className="zp-num" style={{ background: getSensation(l.sensation).couleur }}>
                  {l.x === undefined ? '•' : i + 1}
                </span>
                <span>
                  <strong>{l.label}</strong>
                  <small>
                    {getSensation(l.sensation).label}
                    {l.intensite !== null ? ` · ${l.intensite}/10` : ''}
                  </small>
                </span>
                <button type="button" className="btn-icone" aria-label={`Retirer ${l.label}`} onClick={() => onChange(valeur.filter((x) => x.id !== l.id))}>
                  ✕
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

/** Convertit les points du schéma en dessin du champ « Schéma corporel » du bilan. */
export function dessinDesLocalisations(liste: Localisation[]) {
  return {
    traits: liste
      .filter((l) => l.x !== undefined)
      .map((l) => ({
        id: l.id,
        fond: 'corps',
        sensation: l.sensation,
        outil: 'zone' as const,
        epaisseur: 3,
        intensite: l.intensite,
        points: Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return [Math.round((l.x! + Math.cos(a) * 12) * 10) / 10, Math.round((l.y! + Math.sin(a) * 12) * 10) / 10];
        }).flat(),
      })),
  };
}
