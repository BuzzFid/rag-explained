/** Footer on the hero gradient: logo, link columns and the "simulated" notice. */
import { useI18n } from '../i18n/I18nContext'
import { handleSectionLink } from '../hooks/useHashRoute'
import { Container } from './ui'
import { Logo } from './Nav'

export default function Footer() {
  const { t } = useI18n()
  const link = (id) => (
    <li key={id}>
      <a href={`#/${id}`} onClick={(e) => handleSectionLink(e, id)} className="underline-grow text-[15px] text-mist/90">
        {t(`nav.sections.${id}`)}
      </a>
    </li>
  )

  return (
    <footer className="bg-hero relative overflow-hidden pt-24 pb-10">
      <Container className="relative">
        <Logo />
        <p className="mt-4 max-w-md text-mist/85">{t('footer.tagline')}</p>

        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h2 className="text-2xl font-light">{t('footer.learn')}</h2>
            <ul className="mt-4 grid gap-2">{['problem', 'what', 'pillars', 'pipeline', 'terms'].map(link)}</ul>
          </div>
          <div>
            <h2 className="text-2xl font-light">{t('footer.practice')}</h2>
            <ul className="mt-4 grid gap-2">
              {['chunking', 'retrieval'].map(link)}
              <li>
                <a href="#/quiz" className="underline-grow text-[15px] text-mist/90">
                  {t('nav.quiz')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Course project credit */}
        <div className="mt-16 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
          <p className="text-lg text-mist">{t('footer.author')}</p>
          <span aria-hidden="true" className="hidden text-mist/50 sm:inline">·</span>
          <p className="text-mist/85">
            <bdi>{t('footer.project')}</bdi>
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t-[0.5px] border-white/25 pt-6 text-sm text-mist/80 md:flex-row md:items-center md:justify-between">
          <p>{t('footer.note')}</p>
          <a href="#/" onClick={(e) => handleSectionLink(e, '')} className="underline-grow shrink-0">
            {t('footer.top')} ↑
          </a>
        </div>
      </Container>
    </footer>
  )
}
