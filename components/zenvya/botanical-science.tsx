'use client';
import Link from 'next/link';
import {useState} from 'react';
import {AnimatePresence,motion} from 'motion/react';
import {LIP_BALM_EDITORIAL} from './product-card';
import {useSafeReducedMotion} from './use-reduced-motion';

const BOTANICALS = [
  {
    id: 'saffron',
    name: 'Kashmiri Saffron',
    latin: 'Crocus sativus',
    role: 'Luminous Clarity',
    summary:
      'Hand-picked crimson stigmas steeped in traditional ubtan pastes to support bright, rested everyday radiance.',
    ritual: 'Inspired for Ubtan & Skincare',
  },
  {
    id: 'bhringraj',
    name: 'Bhringraj Leaf',
    latin: 'Eclipta alba',
    role: 'Root & Scalp Balance',
    summary:
      'An anchoring botanical in unhurried oil rituals, valued for nourishing the scalp and grounding evening hair care.',
    ritual: 'Rooted in Hair Oil & Serum',
  },
  {
    id: 'licorice',
    name: 'Licorice Root',
    latin: 'Glycyrrhiza glabra',
    role: 'De-Pigmentation & Calm',
    summary:
      'Harvested for its soothing root extract, licorice helps gently soften uneven lip tone while calming sensitive skin.',
    ritual: 'Featured in Tinted Lip Balm',
  },
  {
    id: 'hibiscus',
    name: 'Crimson Hibiscus',
    latin: 'Hibiscus rosa-sinensis',
    role: 'Softness & Botanical Sheen',
    summary:
      'Petal-rich nourishment paired with gentle cleansing and daily leave-in care to leave hair supple and balanced.',
    ritual: 'Paired with Shampoo & Serum',
  },
] as const;

const LIP_BALM_BENEFITS = [
  {
    num: '01',
    title: 'Intense Hydration',
    text: 'Cushiony balm texture that seals in lasting moisture without heavy waxiness.',
  },
  {
    num: '02',
    title: 'Subtle Berry Tint',
    text: 'Sheer crimson wash engineered to flatter bare skin and build softly in two coats.',
  },
  {
    num: '03',
    title: 'De-Pigmentation',
    text: 'Enriched with licorice root extract to gently support even-toned, luminous lips.',
  },
  {
    num: '04',
    title: 'Heals Chapped Lips',
    text: 'Restorative barrier comfort that softens dry, flaky lips from morning to night.',
  },
] as const;

export function BotanicalScienceBand() {
  const [activeId, setActiveId] = useState<string>(BOTANICALS[0].id);
  const reduced = useSafeReducedMotion();
  const current =
    BOTANICALS.find(item => item.id === activeId) || BOTANICALS[0];

  return (
    <section
      id="botanicals"
      className="science-band-wrap wrap"
      aria-label="Formulation dossier and Lip Balm benefits"
    >
      <div className="science-split">
        <div className="science-dossier glass-plum-strong">
          <div className="science-inner science-sticky">
            <span className="eyebrow science-eyebrow">
              02 / SECTION 02 · BOTANICAL DOSSIER
            </span>
            <h2>
              Botanical <em>Dossier.</em>
            </h2>
            <p className="science-lead">
              Every formulation begins with single-origin Indian botanicals
              paired cleanly for daily skin and scalp balance.
            </p>

            <div
              className="ingredient-tabs"
              role="tablist"
              aria-label="Key botanical ingredients"
            >
              {BOTANICALS.map(item => {
                const isSelected = current.id === item.id;
                return (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    id={`tab-${item.id}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${item.id}`}
                    className={`ingredient-tab${isSelected ? ' active' : ''}`}
                    onClick={() => setActiveId(item.id)}
                  >
                    <span>{item.name}</span>
                    {isSelected && (
                      <motion.span
                        className="ingredient-tab-indicator"
                        layoutId="botanical-dossier-indicator"
                        transition={
                          reduced
                            ? {duration: 0}
                            : {duration: 0.28, ease: [0.22, 1, 0.36, 1]}
                        }
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className="ingredient-panel"
              role="tabpanel"
              id={`panel-${current.id}`}
              aria-labelledby={`tab-${current.id}`}
            >
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={current.id}
                  initial={reduced ? false : {opacity: 0, y: 6}}
                  animate={{opacity: 1, y: 0}}
                  exit={reduced ? undefined : {opacity: 0, y: -4}}
                  transition={{duration: reduced ? 0 : 0.22, ease: 'easeOut'}}
                >
                  <div className="ingredient-panel-meta">
                    <span>{current.latin}</span>
                    <span>{current.role}</span>
                  </div>
                  <h3>{current.name}</h3>
                  <p>{current.summary}</p>
                  <span className="ingredient-ritual">{current.ritual}</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="science-benefits glass-plum-strong">
          <div className="science-inner">
            <span className="eyebrow">
              01 — 04 · {LIP_BALM_EDITORIAL.subtitle}
            </span>
            <h2>
              Inside the
              <br />
              <em>Tinted Lip Balm.</em>
            </h2>
            <div className="numbered-benefits">
              {LIP_BALM_BENEFITS.map(item => (
                <div className="numbered-benefit" key={item.num}>
                  <span className="benefit-num">{item.num}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link className="btn-frosted-pill science-cta" href="/products/lip-balm">
              EXPLORE TINTED LIP BALM <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
