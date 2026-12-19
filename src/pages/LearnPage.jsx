/**
 * Page 1: Learn. Sections, top to bottom:
 * hero -> problem -> what is RAG -> R/A/G -> pipeline -> chunking demo
 * -> retrieval demo -> key words -> quiz call-to-action.
 */
import { motion } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { Container, Section, SectionHeading, Pill, Reveal, ArrowIcon, TermLabel, buttonClass } from '../components/ui'
import HeroPipeline from '../components/HeroPipeline'
import PipelineDiagram from '../components/PipelineDiagram'
import ChunkingDemo from '../components/ChunkingDemo'
import RetrievalDemo from '../components/RetrievalDemo'
import { handleSectionLink } from '../hooks/useHashRoute'

function Hero() {
  const { t } = useI18n()
  return (
    <section id="top" data-section className="bg-hero relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-16">
      {/* Drifting light shapes (decorative) */}
      <div aria-hidden="true" className="aurora -top-20 end-[-10%] h-[520px] w-[520px] bg-glow" />
      <div aria-hidden="true" className="aurora bottom-[-15%] start-[30%] h-[420px] w-[420px] bg-violet [animation-delay:-6s]" />
      {/* Thin frame inside the hero, as in the reference design */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-[84px] bottom-2 border-[0.5px] border-white/20 sm:inset-x-[1%]" />

      <Container className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <Reveal from="start">
          <Pill className="bg-white/10">{t('hero.pill')}</Pill>
          <h1 className="mt-6 text-[40px] leading-[1.1] font-light md:text-[54px] xl:text-[64px]">{t('hero.title')}</h1>
          <p className="mt-6 max-w-xl text-lg text-mist/90 md:text-xl">{t('hero.definition')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#/problem" onClick={(e) => handleSectionLink(e, 'problem')} className={buttonClass('primary', '!px-6 !py-3')}>
              {t('hero.start')} <ArrowIcon />
            </a>
            <a href="#/quiz" className={buttonClass('outline', '!px-6 !py-3')}>
              {t('hero.quiz')}
            </a>
          </div>
        </Reveal>
        <Reveal from="end" delay={0.15}>
          <HeroPipeline />
        </Reveal>
      </Container>
    </section>
  )
}

function Problem() {
  const { t } = useI18n()
  return (
    <Section id="problem" labelledBy="problem-title" className="bg-silk overflow-hidden">
      <Container>
        <SectionHeading id="problem-title" pill={t('problem.pill')} title={t('problem.title')} intro={t('problem.intro')} />
        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          {t('problem.cards').map((card, i) => (
            <Reveal key={i} delay={i * 0.12}>
              {/* Pill + hairline arrow, the reference's feature-column motif */}
              <div className="flex items-center">
                <Pill>{card.tag}</Pill>
                <span aria-hidden="true" className="relative ms-1 h-px flex-1 bg-mist/70">
                  <ArrowIcon className="absolute -end-1 -top-[7.5px] h-4 w-4 text-mist/70" />
                </span>
              </div>
              <h3 className="mt-5 text-[22px] font-light xl:text-[26px]">
                <TermLabel text={card.title} termClass="block text-base opacity-75" />
              </h3>
              <p className="mt-3 text-mist/85">{card.text}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  )
}

function BookIcon({ open }) {
  return (
    <svg viewBox="0 0 64 48" className="h-12 w-16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      {open ? (
        <>
          <path d="M32 10c-6-4-16-5-26-3v34c10-2 20-1 26 3 6-4 16-5 26-3V7c-10-2-20-1-26 3z" />
          <path d="M32 10v34M12 16h14M12 22h14M38 16h14M38 22h10" />
        </>
      ) : (
        <>
          <rect x="14" y="6" width="36" height="36" />
          <path d="M20 6v36M26 18h18" />
          <path d="M40 34l6-6M46 34l-6-6" />
        </>
      )}
    </svg>
  )
}

function WhatIsRag() {
  const { t } = useI18n()
  return (
    <Section id="what" light labelledBy="what-title">
      <Container>
        <SectionHeading id="what-title" light pill={t('what.pill')} title={t('what.title')} />
        <Reveal>
          <p className="mt-6 max-w-4xl text-[22px] leading-snug font-light md:text-[28px]">{t('what.definition')}</p>
        </Reveal>

        <Reveal className="mt-16">
          <h3 className="text-xl font-medium">{t('what.analogyTitle')}</h3>
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Reveal from="start" className="bg-paper border-[0.5px] border-heading/10 p-7 shadow-[0_4px_24px_#0000000a]">
            <p className="text-sm text-muted-dark">{t('what.closedLabel')}</p>
            <div className="mt-4 text-muted-dark">
              <BookIcon open={false} />
            </div>
            <h4 className="mt-4 text-2xl font-light">{t('what.closedTitle')}</h4>
            <p className="mt-2 text-muted-dark">{t('what.closedText')}</p>
          </Reveal>
          <Reveal from="end" className="bg-card glass-strong p-7 text-mist">
            <p className="text-sm text-mist/80">{t('what.openLabel')}</p>
            <div className="mt-4">
              <BookIcon open />
            </div>
            <h4 className="mt-4 text-2xl font-light">{t('what.openTitle')}</h4>
            <p className="mt-2 text-mist/90">{t('what.openText')}</p>
          </Reveal>
        </div>
        <Reveal>
          <p className="mt-8 border-s-2 border-primary ps-4 text-heading">{t('what.note')}</p>
        </Reveal>
      </Container>
    </Section>
  )
}

function Pillars() {
  const { t } = useI18n()
  return (
    <Section id="pillars" labelledBy="pillars-title" className="overflow-hidden bg-ink">
      <Container>
        <SectionHeading id="pillars-title" pill={t('pillars.pill')} title={t('pillars.title')} intro={t('pillars.intro')} />
        <div className="relative mt-16">
          {/* Connecting line drawn while scrolling (mirrored in Arabic) */}
          <svg aria-hidden="true" viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 hidden h-full w-full rtl:-scale-x-100 md:block">
            <motion.path
              d="M 120 150 C 260 20, 330 300, 500 200 S 760 20, 880 120"
              fill="none"
              stroke="#9a8cff"
              strokeWidth="1.5"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
            />
          </svg>
          <ol className="relative grid gap-6 md:grid-cols-3">
            {t('pillars.items').map((item, i) => (
              <Reveal key={item.letter} as="li" delay={i * 0.15} className={`glass bg-violet/25 p-7 ${i === 1 ? 'md:mt-24' : ''}`}>
                <span className="ltr block text-6xl font-light text-glow" aria-hidden="true">
                  {item.letter}
                </span>
                <h3 className="mt-4 text-2xl font-light">
                  <TermLabel text={item.name} termClass="block text-base opacity-70" />
                </h3>
                <p className="mt-3 text-mist/85">{item.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  )
}

function Pipeline() {
  const { t } = useI18n()
  return (
    <Section id="pipeline" labelledBy="pipeline-title" className="bg-[#14122a]">
      <Container>
        <SectionHeading id="pipeline-title" pill={t('pipeline.pill')} title={t('pipeline.title')} intro={t('pipeline.intro')} />
        <Reveal className="mt-12">
          <PipelineDiagram />
        </Reveal>
      </Container>
    </Section>
  )
}

function Chunking() {
  const { t } = useI18n()
  return (
    <Section id="chunking" light labelledBy="chunking-title">
      <Container>
        <SectionHeading id="chunking-title" light pill={t('chunking.pill')} title={t('chunking.title')} intro={t('chunking.intro')} />
        <Reveal className="mt-12">
          <ChunkingDemo />
        </Reveal>
      </Container>
    </Section>
  )
}

function Retrieval() {
  const { t } = useI18n()
  return (
    <Section id="retrieval" labelledBy="retrieval-title" className="bg-ink">
      <Container>
        <SectionHeading id="retrieval-title" pill={t('retrieval.pill')} title={t('retrieval.title')} intro={t('retrieval.intro')} />
        <Reveal className="mt-12">
          <RetrievalDemo />
        </Reveal>
      </Container>
    </Section>
  )
}

function Terms() {
  const { t } = useI18n()
  return (
    <Section id="terms" light labelledBy="terms-title">
      <Container>
        <SectionHeading id="terms-title" light pill={t('terms.pill')} title={t('terms.title')} />
        <dl className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t('terms.items').map((item, i) => (
            <Reveal key={i} delay={(i % 3) * 0.08} className="bg-paper border-[0.5px] border-heading/10 p-5">
              <dt className="text-lg font-medium text-heading">
                <TermLabel text={item.term} termClass="text-sm font-normal text-muted-dark" />
              </dt>
              <dd className="mt-2 text-muted-dark">{item.def}</dd>
            </Reveal>
          ))}
        </dl>
      </Container>
    </Section>
  )
}

function QuizCta() {
  const { t } = useI18n()
  return (
    <section className="bg-hero relative overflow-hidden py-24">
      <div aria-hidden="true" className="aurora -top-24 start-[20%] h-[380px] w-[380px] bg-glow" />
      <Container className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <Reveal from="start">
          <h2 className="text-[30px] font-light md:text-[40px]">{t('cta.title')}</h2>
          <p className="mt-3 text-lg text-mist/85">{t('cta.text')}</p>
        </Reveal>
        <Reveal from="end">
          <a href="#/quiz" className={buttonClass('light', '!px-7 !py-3.5 text-lg')}>
            {t('cta.button')} <ArrowIcon />
          </a>
        </Reveal>
      </Container>
    </section>
  )
}

export default function LearnPage() {
  return (
    <>
      <Hero />
      <Problem />
      <WhatIsRag />
      <Pillars />
      <Pipeline />
      <Chunking />
      <Retrieval />
      <Terms />
      <QuizCta />
    </>
  )
}
