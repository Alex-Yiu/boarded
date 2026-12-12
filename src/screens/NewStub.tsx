import { motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { StubFront } from '../components/StubCard';
import { Sheet, TopBar } from '../components/ui';
import { usePhotoUrl } from '../components/usePhotoUrl';
import { db, newId } from '../lib/db';
import { withYear, type Draft } from '../lib/draft';
import { compressPhoto } from '../lib/photo';
import { cleanName, MAX_NAME } from '../lib/name';
import { randomTilt } from '../lib/stickers';
import { THEMES } from '../lib/themes';
import type { Stub } from '../lib/types';
import { STICKERS } from '../stickers/art';
import { Sticker } from '../stickers/Sticker';

export const MOODS = ['🥳', '😍', '🤩', '😌', '🥹', '😴', '😬', '🤯'];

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
  const [pick, setPick] = useState<number | null>(null); // sticker slot being edited, -1 = add
  const [busy, setBusy] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const photoUrl = usePhotoUrl(d.photo);
  const thisYear = new Date().getFullYear();

  const update = (patch: Partial<Draft>) => setD(x => ({ ...x, ...patch }));
  const year = +d.date.slice(0, 4);
  const yearChoices = d.julian ? [...new Set([year - 1, year, Math.min(year + 1, thisYear)])] : [];

  const save = async () => {
    setBusy(true);
    const { julian: _j, proposedYear: _p, ...rest } = d;
    const stub: Stub = { ...rest, travelerName: cleanName(rest.travelerName ?? '') || undefined, id: d.id ?? newId(), createdAt: d.createdAt ?? Date.now() };
    await db.stubs.put(stub);
    const ids = [...saved, stub.id];
    setBusy(false);
    if (i + 1 < drafts.length) { setSaved(ids); setI(i + 1); setD(drafts[i + 1]); window.scrollTo({ top: 0 }); }
    else onDone(ids);
  };

  const setSticker = (id: string) => {
    const theme = (STICKERS[id]?.theme ?? 'default') as Stub['stickers'][number]['theme'];
    const next = [...d.stickers];
    if (pick === -1) next.push({ id, theme, tilt: randomTilt() });
    else if (pick !== null) next[pick] = { ...next[pick], id, theme };
    update({ stickers: next });
    setPick(null);
  };

  return (
    <div>
      <TopBar title={editing ? 'Edit stub' : drafts.length > 1 ? `Flight ${i + 1} of ${drafts.length}` : 'New stub'} onBack={onCancel} />

      <div className="printer" key={i}>
        {!editing && <div className="printer-slot"><span className="led" /><span className="slit" /><span className="led" style={{ background: '#ffc83a', boxShadow: '0 0 8px #ffc83a' }} /></div>}
        <div className={editing ? '' : 'printer-out'}>
          <div className={editing ? '' : 'printer-clip'}>
            <motion.div
              initial={editing ? false : { y: '-105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 1.1, ease: [0.3, 0.9, 0.4, 1] }}>
              <StubFront stub={d} name={d.travelerName || travelerName} popStickers={!editing} onStickerTap={idx => setPick(idx)} selectedSticker={pick} />
            </motion.div>
          </div>
        </div>
      </div>
      <p className="hint" style={{ textAlign: 'center', margin: '6px 0 0' }}>Tap a sticker to swap or remove it.</p>

      <div className="editor">
        {d.julian && (
          <div className="section">
            <div className="eyebrow">Which year was this flight?</div>
            <div className="chips">
              {yearChoices.map(y => (
                <button key={y} className={`chip ${y === year ? 'on' : ''}`} onClick={() => setD(withYear(d, y))}>
                  {y}{y === d.proposedYear ? ' · our guess' : ''}
                </button>
              ))}
            </div>
            <div className="hint">Boarding passes only store the day, not the year, so please check this one.</div>
          </div>
        )}

        <div className="section">
          <div className="eyebrow">Name on this stub</div>
          <input className="input" maxLength={MAX_NAME} value={d.travelerName ?? ''}
            placeholder={travelerName ? `${travelerName} (your usual name)` : 'Add a name, e.g. Juan + Maria'}
            style={{ fontFamily: 'var(--f-code)', fontWeight: 900, fontSize: 22, textTransform: 'uppercase', padding: '8px 14px' }}
            onChange={e => update({ travelerName: e.target.value })} />
          <div className="hint">{travelerName ? 'Leave empty to use your usual name. Flew with someone? Add them here.' : 'Optional. Set a default name in Stats → Your name.'}</div>
        </div>

        <div className="section">
          <div className="eyebrow">Mood</div>
          <div className="moods">
            {MOODS.map(m => <button key={m} className={`mood-btn ${d.mood === m ? 'on' : ''}`} onClick={() => update({ mood: d.mood === m ? '' : m })}>{m}</button>)}
          </div>
        </div>

        <div className="section">
          <div className="eyebrow">One line about it</div>
          <input className="input" maxLength={70} value={d.note} placeholder="Window seat, sunrise over the islands…"
            style={{ fontFamily: 'var(--f-hand)', fontSize: 22, padding: '8px 14px' }}
            onChange={e => update({ note: e.target.value })} />
        </div>

        <div className="section">
          <div className="eyebrow">Favorite photo (goes on the back)</div>
          <div className="photo-pick">
            {photoUrl ? <img className="photo-thumb" src={photoUrl} alt="" /> : <div className="photo-thumb" />}
            <input ref={photoInput} type="file" accept="image/*" hidden onChange={async e => {
              const f = e.target.files?.[0]; if (!f) return;
              update({ photo: await compressPhoto(f) });
            }} />
            <button className="btn small secondary" onClick={() => photoInput.current?.click()}>{d.photo ? 'Change photo' : 'Add photo'}</button>
            {d.photo && <button className="link" onClick={() => update({ photo: undefined })}>Remove</button>}
          </div>
        </div>

        {d.stickers.length < 3 && <button className="btn small secondary" style={{ justifySelf: 'start' }} onClick={() => setPick(-1)}>+ Add a sticker</button>}

        <button className="btn block" onClick={save} disabled={busy}>
          {editing ? 'Save changes' : i + 1 < drafts.length ? 'Save & next flight' : 'Add to my collection'}
        </button>
      </div>

      <Sheet open={pick !== null} onClose={() => setPick(null)}>
        <StickerPicker current={pick !== null && pick >= 0 ? d.stickers[pick]?.id : undefined} unlockedRare={unlockedRare} onPick={setSticker}
          onRemove={pick !== null && pick >= 0 && d.stickers.length > 1 ? () => { update({ stickers: d.stickers.filter((_, k) => k !== pick) }); setPick(null); } : undefined} />
      </Sheet>
    </div>
  );
}

function StickerPicker({ current, unlockedRare, onPick, onRemove }: { current?: string; unlockedRare: string[]; onPick: (id: string) => void; onRemove?: () => void }) {
  const tabs = [...Object.values(THEMES).map(t => ({ id: t.id as string, label: t.label, list: t.stickers })), { id: 'rare', label: '✦ Rare', list: Object.keys(STICKERS).filter(k => k.startsWith('rare-')) }];
  const start = current ? (STICKERS[current]?.theme ?? 'tropical') : 'tropical';
  const [tab, setTab] = useState(start);
  const active = tabs.find(t => t.id === tab) ?? tabs[0];
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="h2">{current ? 'Swap sticker' : 'Add a sticker'}</h2>
        {onRemove && <button className="btn small secondary" onClick={onRemove}>Remove</button>}
      </div>
      <div className="picker-tabs">
        {tabs.map(t => <button key={t.id} className={`chip ${t.id === tab ? 'on' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </div>
      <div className="picker-grid">
        {active.list.map(id => {
          const locked = active.id === 'rare' && !unlockedRare.includes(id);
          return (
            <button key={id} className={id === current ? 'on' : ''} disabled={locked} onClick={() => onPick(id)}
              style={locked ? { filter: 'grayscale(1) brightness(.6)', opacity: .45 } : undefined} aria-label={STICKERS[id].label}>
              <Sticker id={id} size={84} />
            </button>
          );
        })}
      </div>
      {active.id === 'rare' && <div className="picker-locked">Rare stickers unlock with badges: first international flight, 10,000 km, and once around the Earth.</div>}
    </div>
  );
}
