import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { audioEngine } from '../utils/audio';
import { MonumentConfig } from '../types/game';

interface UniquePuzzleOverlayProps {
  monument: MonumentConfig;
  onClose: () => void;
  onSolved: () => void;
}

/** Unique, culturally accurate architectural challenge tailored to each of the 6 Bhaktapur monuments */
export const UniquePuzzleOverlay: React.FC<UniquePuzzleOverlayProps> = ({
  monument,
  onClose,
  onSolved,
}) => {
  const language = useGameStore((s) => s.language);
  const kind = monument.uniquePuzzle;

  // Nyatapola: Order the 5 legendary guardian pairs bottom-to-top
  const guardians = [
    { id: 'wrestlers', order: 1, label: { en: 'Jaimal & Phatta (Wrestlers)', ne: 'जयमल र पत्ता (पहलमान)' }, icon: '💪' },
    { id: 'elephants', order: 2, label: { en: 'Elephants (10× stronger)', ne: 'हात्ती (१० गुणा बलियो)' }, icon: '🐘' },
    { id: 'lions', order: 3, label: { en: 'Lions (10× stronger)', ne: 'सिंह (१० गुणा बलियो)' }, icon: '🦁' },
    { id: 'griffins', order: 4, label: { en: 'Griffins / Sharduls', ne: 'शार्दूल (पखेटा सिंह)' }, icon: '🦅' },
    { id: 'goddesses', order: 5, label: { en: 'Singhini & Baghini Goddesses', ne: 'सिंघिनी र ब्याघिनी देवी' }, icon: '👑' },
  ];
  const [ordered, setOrdered] = useState<string[]>([]);

  // Bhairavnath / Palace / Golden Gate / Pottery simple tactile puzzle states
  const [selectedAngles, setSelectedAngles] = useState<number[]>([90, 180, 270, 90]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [glazeChoice, setGlazeChoice] = useState<'red' | 'black' | 'gold' | null>(null);
  const [heatChoice, setHeatChoice] = useState<'slow' | 'rush' | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const finish = () => {
    audioEngine.playStageComplete();
    onSolved();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(14, 8, 4, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        className="wood-panel animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        style={{ width: 'min(520px, 95vw)', borderRadius: '22px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="font-display" style={{ fontSize: '1.15rem', color: '#ffd166' }}>
            {monument.name[language]} — {language === 'en' ? 'Master Challenge' : 'शिल्प चुनौती'}
          </h3>
          <button className="circle-wood-btn" style={{ width: '32px', height: '32px' }} onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        {/* NYATAPOLA: 5-Tier Guardian Staircase Alignment */}
        {kind === 'nyatapola_balance' && (
          <>
            <p style={{ fontSize: '0.84rem', color: '#e6d3bd' }}>
              {language === 'en'
                ? 'Select the 5 legendary guardian statue pairs from bottom terrace (1) to top terrace (5) to restore Nyatapola’s sacred strength hierarchy!'
                : 'न्यातपोलको सिँढीमा तल (१) देखि माथि (५) सम्म रक्षक मूर्तिहरूको सही क्रम छान्नुहोस्!'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[guardians[2], guardians[0], guardians[4], guardians[1], guardians[3]].map((g) => {
                const done = ordered.includes(g.id);
                return (
                  <button
                    key={g.id}
                    disabled={done}
                    onClick={() => {
                      if (g.order !== ordered.length + 1) {
                        audioEngine.playWrong();
                        setMsg(
                          language === 'en'
                            ? `Each tier is 10× stronger than the one below! Pick Step ${ordered.length + 1}.`
                            : `तल्लो तहभन्दा माथिको १० गुणा बलियो हुन्छ! चरण ${ordered.length + 1} छान्नुहोस्।`
                        );
                        return;
                      }
                      audioEngine.playCorrect();
                      const next = [...ordered, g.id];
                      setOrdered(next);
                      setMsg(null);
                      if (next.length === 5) finish();
                    }}
                    style={{
                      padding: '9px 12px',
                      borderRadius: '11px',
                      border: done ? '1.5px solid #6ee7a0' : '1px solid rgba(212,161,74,0.45)',
                      background: done ? 'rgba(30,68,42,0.7)' : 'rgba(54,31,19,0.85)',
                      color: done ? '#a7f3d0' : '#fff5e1',
                      cursor: done ? 'default' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                    }}
                  >
                    <span>{g.icon} {g.label[language]}</span>
                    {done && <CheckCircle2 size={15} color="#6ee7a0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* BHAIRAVNATH / PALACE / GOLDEN GATE: Symmetrical Alignment */}
        {(kind === 'bhairav_pillars' || kind === 'palace_lattice' || kind === 'goldengate_symmetry') && (
          <>
            <p style={{ fontSize: '0.84rem', color: '#e6d3bd' }}>
              {kind === 'bhairav_pillars'
                ? language === 'en'
                  ? 'Rotate all 4 structural Sal-wood brackets upright (0°) to balance Bhairavnath’s broad triple roof.'
                  : 'भैरवनाथको फराकिलो छाना सन्तुलनमा राख्न ४ वटै काठका टुँडाल सीधा (०°) घुमाउनुहोस्।'
                : kind === 'palace_lattice'
                ? language === 'en'
                  ? 'Align all 4 carved lattice window panels into seamless nail-less symmetry!'
                  : 'किला बिनाको सन्तुलनको लागि ४ वटै काठका झ्याल सीधा (०°) मिलाउनुहोस्!'
                : language === 'en'
                ? 'Align all 4 repoussé Ashtamangala medallions symmetrically around Goddess Taleju!'
                : 'तलेजु भवानीको वरपर ४ वटै सुनौला अष्टमङ्गल चिह्न सीधा मिलाउनुहोस्!'}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {selectedAngles.map((ang, i) => (
                <button
                  key={i}
                  onClick={() => {
                    audioEngine.playRotate();
                    const next = selectedAngles.map((a, idx) => (idx === i ? (a + 90) % 360 : a));
                    setSelectedAngles(next);
                    if (next.every((a) => a === 0)) finish();
                  }}
                  style={{
                    height: '82px',
                    borderRadius: '14px',
                    border: ang === 0 ? '2px solid #6ee7a0' : '2px solid #d4a14a',
                    background: ang === 0 ? 'rgba(30,68,42,0.72)' : 'rgba(54,31,19,0.85)',
                    color: '#ffd166',
                    fontSize: '1.9rem',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'inline-block', transform: `rotate(${ang}deg)`, transition: 'transform 0.2s ease' }}>
                    {kind === 'bhairav_pillars' ? '🪵' : kind === 'palace_lattice' ? '🪟' : '✺'}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* DATTATREYA: Identify Authentic Features */}
        {kind === 'dattatreya_identify' && (
          <>
            <p style={{ fontSize: '0.84rem', color: '#e6d3bd' }}>
              {language === 'en'
                ? 'Select the 3 authentic heritage features of Dattatreya Temple:'
                : 'दत्तात्रेय मन्दिरका ३ वास्तविक ऐतिहासिक विशेषताहरू छान्नुहोस्:'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[
                { id: 'garuda', ok: true, label: { en: 'Monolithic Golden Garuda Pillar', ne: 'सुनौलो गरुड ढुङ्गा स्तम्भ' } },
                { id: 'glass', ok: false, label: { en: 'Steel & Glass Observation Deck', ne: 'फलाम र सिसाको मञ्च' } },
                { id: 'single_tree', ok: true, label: { en: 'Timber Legendarily from One Giant Tree', ne: 'एउटै विशाल रूखको काठ' } },
                { id: 'trinity', ok: true, label: { en: 'Shrine to Trinity (Brahma, Vishnu, Shiva)', ne: 'ब्रह्मा, विष्णु, महेश्वरको मन्दिर' } },
              ].map((opt) => {
                const picked = pickedIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      if (!opt.ok) {
                        audioEngine.playWrong();
                        setMsg(language === 'en' ? 'Not an authentic Dattatreya feature!' : 'यो वास्तविक विशेषता होइन!');
                        return;
                      }
                      audioEngine.playCorrect();
                      const next = picked ? pickedIds : [...pickedIds, opt.id];
                      setPickedIds(next);
                      setMsg(null);
                      if (next.length === 3) finish();
                    }}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '11px',
                      border: picked ? '1.5px solid #6ee7a0' : '1px solid rgba(212,161,74,0.45)',
                      background: picked ? 'rgba(30,68,42,0.7)' : 'rgba(54,31,19,0.85)',
                      color: '#fff5e1',
                      textAlign: 'left',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    {picked ? '✓ ' : ''}{opt.label[language]}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* POTTERY SQUARE: Traditional Terracotta Firing Choice */}
        {kind === 'pottery_glaze' && (
          <>
            <p style={{ fontSize: '0.84rem', color: '#e6d3bd' }}>
              {language === 'en'
                ? 'Choose the authentic Talako clay slip and communal kiln firing method!'
                : 'तालाकोको परम्परागत माटो र भट्टी पकाउने विधि छान्नुहोस्!'}
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {(['red', 'black', 'gold'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setGlazeChoice(g)}
                  className={glazeChoice === g ? 'btn-primary' : 'btn-secondary'}
                  style={{ flex: 1, padding: '8px' }}
                >
                  {g === 'red' ? 'Terracotta Red' : g === 'black' ? 'Black Alluvial' : 'Painted Gold'}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setHeatChoice('slow')}
                className={heatChoice === 'slow' ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1, padding: '8px' }}
              >
                {language === 'en' ? 'Slow Straw & Ash Fire' : 'मन्द पराल र खरानी आगो'}
              </button>
              <button
                onClick={() => setHeatChoice('rush')}
                className={heatChoice === 'rush' ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1, padding: '8px' }}
              >
                {language === 'en' ? 'High Blast Flame' : 'तीव्र आगो'}
              </button>
            </div>
            <button
              className="btn-primary"
              disabled={!glazeChoice || !heatChoice}
              onClick={() => {
                if (heatChoice === 'slow') {
                  finish();
                } else {
                  audioEngine.playWrong();
                  setMsg(
                    language === 'en'
                      ? 'Too fast cracks the vessels! Choose slow straw & ash firing.'
                      : 'तीव्र आगोले भाँडा चर्किन्छ! मन्द पराल र खरानी आगो छान्नुहोस्।'
                  );
                }
              }}
            >
              {language === 'en' ? 'Fire Pottery Batch 🔥' : 'भाँडा पकाउनुहोस् 🔥'}
            </button>
          </>
        )}

        {msg && <div style={{ fontSize: '0.8rem', color: '#fca5a5', textAlign: 'center', fontWeight: 700 }}>{msg}</div>}
      </div>
    </div>
  );
};
