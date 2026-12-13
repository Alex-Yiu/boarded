import { motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { StubFront } from '../components/StubCard';
import { Sheet, TopBar } from '../components/ui';
import { usePhotoUrl } from '../components/usePhotoUrl';
import { cityName } from '../lib/airports';
import { db, newId } from '../lib/db';
import { withYear, type Draft } from '../lib/draft';
import { cleanName, MAX_NAME } from '../lib/name';
import { compressPhoto } from '../lib/photo';
import { randomTilt, themeForAirport } from '../lib/stickers';
import { getAirport } from '../lib/airports';
import { stickerThemeFor, THEMES } from '../lib/themes';
import type { PlacedSticker, Stub } from '../lib/types';
import { STICKERS } from '../stickers/art';
import { Sticker } from '../stickers/Sticker';

const MAX_STICKERS = 3;

interface Props {
  drafts: Draft[];
  editing?: boolean;
  unlockedRare: string[];
  travelerName: string;
  onDone: (savedIds: string[]) => void;
  onCancel: () => void;
}

export function NewStub({ drafts, editing, unlockedRare, travelerName, onDone, onCancel }: Props) {
  const [i, setI] = useState(0);
  const [d, setD] = useState<Draft>(drafts[0]);
  const [saved, setSaved] = useState<string[]>([]);
  const [browse, setBrowse] = useState(false);
  const [busy, setBusy] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const photoUrl = usePhotoUrl(d.photo);
  const thisYear = new Date().getFullYear();

  const update = (patch: Partial<Draft>) => setD(x => ({ ...x, ...patch }));
  const year = +d.date.slice(0, 4);
  const minYear = 1990, maxYear = thisYear + 1;
  const setYear = (y: number) => {
    y = Math.min(maxYear, Math.max(minYear, y));
    if (d.julian) { setD(withYear(d, y)); return; }
    const [, mm, dd] = d.date.split('-');
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    update({ date: `${y}-${mm}-${mm === '02' && dd === '29' && !leap ? '28' : dd}` });
  };
  const prettyDate = new Date(`${d.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'long' });
  const theme = stickerThemeFor(themeForAirport(d.to), getAirport(d.to)?.country, d.date);
  const has = (id: string) => d.stickers.some(s => s.id === id);
  const full = d.stickers.length >= MAX_STICKERS;

  const toggleSticker = (id: string) => {
    if (has(id)) { update({ stickers: d.stickers.filter(s => s.id !== id) }); return; }
    if (full) return;
    const t = (STICKERS[id]?.theme ?? 'default') as PlacedSticker['theme'];
    update({ stickers: [...d.stickers, { id, theme: t, tilt: randomTilt() }] });
  };

  const save = async () => {
    setBusy(true);
    const { julian: _j, proposedYear: _p, ...rest } = d;
    const stub: Stub = { ...rest, travelerName: cleanName(rest.travelerName ?? '').toUpperCase() || undefined, id: d.id ?? newId(), createdAt: d.createdAt ?? Date.now() };
    await db.stubs.put(stub);
    const ids = [...saved, stub.id];
    setBusy(false);
    if (i + 1 < drafts.length) { setSaved(ids); setI(i + 1); setD(drafts[i + 1]); window.scrollTo({ top: 0 }); }
    else onDone(ids);
  };

  return (
    <div>
      <TopBar title={editing ? 'Edit stub' : drafts.length > 1 ? `Flight ${i + 1} of ${drafts.length}` : 'New stub'} onBack={onCancel} />

      <div className="printer" key={i}>
        {!editing && <div className="printer-slot" />}
        <div className={editing ? '' : 'printer-out'}>
          <div className={editing ? '' : 'printer-clip'}>
            <motion.div initial={editing ? false : { y: '-105%' }} animate={{ y: '0%' }} transition={{ duration: 1.2, ease: [0.25, 0.9, 0.35, 1] }}>
              <StubFront stub={d} name={d.travelerName || travelerName} popStickers={false}
                onStickerTap={idx => update({ stickers: d.stickers.filter((_, k) => k !== idx) })} />
            </motion.div>
          </div>
        </div>
      </div>

      <div className="editor">
        <div className="section">
          <div className="eyebrow">Flight date</div>
          <div className="date-row">
            <div style={{ minWidth: 0 }}>
              <div className="date-day">{prettyDate}</div>
              {d.julian ? (
                <div className="hint">{year === d.proposedYear ? 'Year is our best guess. Passes only store the day.' : 'Passes only store the day, so the year is up to you.'}</div>
              ) : (
                <label className="link date-change">Change date
                  <input type="date" value={d.date} max={`${maxYear}-12-31`} onChange={e => e.target.value && update({ date: e.target.value })} />
                </label>
              )}
            </div>
            <div className="stepper" role="group" aria-label="Year">
              <button onClick={() => setYear(year - 1)} disabled={year <= minYear} aria-label="Previous year">−</button>
              <motion.span key={year} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{year}</motion.span>
              <button onClick={() => setYear(year + 1)} disabled={year >= maxYear} aria-label="Next year">+</button>
            </div>
          </div>
        </div>

        <div className="section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div className="eyebrow">Stickers · optional</div>
            <span className="hint">{d.stickers.length}/{MAX_STICKERS}</span>
          </div>
          <div className="hint" style={{ marginTop: -4 }}>Picked for {cityName(d.to)}{theme.id === 'snow' && themeForAirport(d.to).id !== 'snow' ? ' in winter' : ''}. Tap to add; tap one on the stub to remove it.</div>
          <div className="sticker-row">
            {theme.stickers.map(id => (
              <motion.button key={id} className={`sticker-opt ${has(id) ? 'on' : ''}`} onClick={() => toggleSticker(id)}
                disabled={!has(id) && full} style={!has(id) && full ? { opacity: .4 } : undefined} whileTap={{ scale: .92 }}
                aria-pressed={has(id)} aria-label={STICKERS[id].label}>
                <Sticker id={id} size={74} />
                {has(id) && <span className="tick">✓</span>}
              </motion.button>
            ))}
            <button className="sticker-opt more" onClick={() => setBrowse(true)}>All<br />stickers</button>
          </div>
        </div>

        <div className="section">
          <div className="eyebrow">A line about it</div>
          <input className="input" maxLength={70} value={d.note} placeholder="Sunrise over the islands"
            style={{ fontSize: 17, padding: '12px 15px' }}
            onChange={e => update({ note: e.target.value })} />
        </div>

        <div className="section">
          <div className="eyebrow">Photo · on the back</div>
          <div className="photo-pick">
            {photoUrl ? <img className="photo-thumb" src={photoUrl} alt="" /> : <div className="photo-thumb" />}
            <input ref={photoInput} type="file" accept="image/*" hidden onChange={async e => {
              const f = e.target.files?.[0]; if (!f) return;
              update({ photo: await compressPhoto(f) });
            }} />
            <button className="btn small secondary" onClick={() => photoInput.current?.click()}>{d.photo ? 'Change' : 'Add photo'}</button>
            {d.photo && <button className="link" onClick={() => update({ photo: undefined })}>Remove</button>}
          </div>
        </div>

        <div className="section">
          <div className="eyebrow">Name on this stub</div>
          <input className="input code" maxLength={MAX_NAME} value={d.travelerName ?? ''}
            placeholder={travelerName || 'LAST / FIRST'}
            onChange={e => update({ travelerName: e.target.value })} />
          <div className="hint">{travelerName ? 'Leave empty to use your usual name. Flew with someone? e.g. OTAZA / ALEXANDER +1.' : 'Optional, airline style: LAST / FIRST. Set a default in Stats.'}</div>
        </div>

        <button className="btn block" onClick={save} disabled={busy} style={{ marginTop: 4 }}>
          {editing ? 'Save changes' : i + 1 < drafts.length ? 'Save and next flight' : 'Add to collection'}
        </button>
      </div>

      <Sheet open={browse} onClose={() => setBrowse(false)}>
        <StickerPicker start={theme.id} selected={d.stickers.map(s => s.id)} full={full} unlockedRare={unlockedRare} onToggle={toggleSticker} onDone={() => setBrowse(false)} />
      </Sheet>
    </div>
  );
}

function StickerPicker({ start, selected, full, unlockedRare, onToggle, onDone }: {
  start: string; selected: string[]; full: boolean; unlockedRare: string[]; onToggle: (id: string) => void; onDone: () => void;
}) {
  const tabs = [...Object.values(THEMES).map(t => ({ id: t.id as string, label: t.label, list: t.stickers })), { id: 'rare', label: 'Rare', list: Object.keys(STICKERS).filter(k => k.startsWith('rare-')) }];
  const [tab, setTab] = useState(start);
  const active = tabs.find(t => t.id === tab) ?? tabs[0];
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="h2">Stickers</h2>
        <button className="btn small" onClick={onDone}>Done</button>
      </div>
      <div className="picker-tabs" ref={el => { el?.querySelector('.chip.on')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }}>
        {tabs.map(t => <button key={t.id} className={`chip ${t.id === tab ? 'on' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </div>
      <div className="picker-grid">
        {active.list.map(id => {
          const locked = active.id === 'rare' && !unlockedRare.includes(id);
          const on = selected.includes(id);
          const disabled = locked || (!on && full);
          return (
            <button key={id} className={on ? 'on' : ''} disabled={disabled} onClick={() => onToggle(id)} aria-pressed={on}
              style={disabled ? { opacity: locked ? .3 : .45, filter: locked ? 'grayscale(1)' : undefined } : undefined} aria-label={STICKERS[id].label}>
              <Sticker id={id} size={84} />
            </button>
          );
        })}
      </div>
      <div className="hint">{active.id === 'rare' ? 'Rare stickers unlock with badges: first international flight, 10,000 km, and once around the Earth.' : full ? `Up to ${MAX_STICKERS} per stub. Tap one you've added to remove it.` : `Up to ${MAX_STICKERS} per stub.`}</div>
    </div>
  );
}
