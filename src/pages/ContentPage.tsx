import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, Phone } from 'lucide-react'
import { getContentPage, getGuidePages, type ContentPage as ContentPageData } from '../data/contentPages'

interface ContentPageProps {
  page: ContentPageData
}

const ContentPage = ({ page }: ContentPageProps) => {
  const related = page.related
    .map((path) => getContentPage(path))
    .filter((item): item is ContentPageData => Boolean(item))
  const parent = page.parent ? getContentPage(page.parent) : undefined
  const guides = page.kind === 'hub' ? getGuidePages() : []

  return (
    <div className="pt-20">
      <section className="section-padding pb-8 sm:pb-10">
        <div className="container-custom max-w-4xl">
          <nav aria-label="Навигация" className="mb-6 text-sm text-gray-600">
            <ol className="flex flex-wrap items-center gap-1">
              <li>
                <Link to="/" className="hover:text-luxury-purple underline">Начало</Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-4 h-4" />
              </li>
              {parent && (
                <>
                  <li>
                    <Link to={parent.path} className="hover:text-luxury-purple underline">{parent.label}</Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="w-4 h-4" />
                  </li>
                </>
              )}
              <li aria-current="page" className="text-gray-800">{page.label}</li>
            </ol>
          </nav>

          <h1 className="text-4xl md:text-5xl font-handwriting font-bold mb-6">
            <span className="text-gradient">{page.h1}</span>
          </h1>
          {page.kind === 'guide' && (
            <p className="text-sm text-gray-600 mb-6">
              Rozi's Luxury Dog Hotel · Обновено на{' '}
              <time dateTime={page.updated}>{page.updated.split('-').reverse().join('.')}</time>
            </p>
          )}
          {page.intro.map((paragraph) => (
            <p key={paragraph} className="text-lg md:text-xl text-gray-700 leading-relaxed mb-4">
              {paragraph}
            </p>
          ))}
          {page.offer && (
            <p className="inline-block mt-2 rounded-2xl bg-white/90 shadow-md px-5 py-3 text-xl font-bold text-gradient">
              {page.offer.price}€ {page.offer.unit}
            </p>
          )}
        </div>
      </section>

      {guides.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 pb-8" aria-label="Статии">
          <ul className="container-custom max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-5">
            {guides.map((guide) => (
              <li key={guide.path}>
                <Link
                  to={guide.path}
                  className="flex flex-col h-full bg-white/90 rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  <h2 className="text-xl font-elegant font-semibold text-gray-800 mb-2">{guide.h1}</h2>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">{guide.description}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-luxury-purple">
                    Прочетете
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.sections.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 pb-8">
          <div className="container-custom max-w-4xl space-y-6">
            {page.sections.map((section) => (
              <div key={section.heading} className="bg-white/90 rounded-2xl shadow-md p-6 md:p-8">
                <h2 className="text-2xl font-elegant font-semibold text-gray-800 mb-4">{section.heading}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="text-gray-700 leading-relaxed mb-3 last:mb-0">{paragraph}</p>
                ))}
                {section.list && (
                  <ul className="space-y-2">
                    {section.list.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-gray-700">
                        <Check className="w-5 h-5 text-luxury-purple mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {page.faqs && page.faqs.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 pb-8" aria-labelledby="page-faq-heading">
          <div className="container-custom max-w-4xl">
            <h2 id="page-faq-heading" className="text-2xl md:text-3xl font-handwriting font-bold text-gray-800 mb-6">
              Въпроси и отговори
            </h2>
            <div className="space-y-4">
              {page.faqs.map((item) => (
                <details key={item.question} className="bg-white rounded-2xl shadow-md p-5">
                  <summary className="cursor-pointer text-lg font-semibold text-gray-800">{item.question}</summary>
                  <p className="mt-3 text-gray-700 leading-relaxed">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="container-custom max-w-4xl rounded-3xl bg-gradient-to-br from-luxury-purple to-soft-pink text-white p-8 text-center shadow-xl">
          <h2 className="text-2xl md:text-3xl font-elegant font-semibold mb-3">Резервирайте място за вашето куче</h2>
          <p className="text-white/90 mb-6">Обадете се или ни пишете – ще ви отговорим за свободните дати.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="tel:+359882739396"
              className="inline-flex items-center justify-center gap-2 bg-white text-luxury-purple px-6 py-3 rounded-full font-bold shadow-lg"
            >
              <Phone className="w-5 h-5" aria-hidden="true" />
              0882 739 396
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/70 px-6 py-3 rounded-full font-semibold"
            >
              Контакти
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-padding pt-4" aria-labelledby="related-heading">
          <div className="container-custom max-w-4xl">
            <h2 id="related-heading" className="text-2xl font-elegant font-semibold text-gray-800 mb-4">Вижте още</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="flex items-center justify-between gap-3 h-full bg-white/90 rounded-2xl shadow-md p-5 hover:shadow-lg transition-shadow"
                  >
                    <span>
                      <span className="block font-semibold text-gray-800">{item.h1}</span>
                      <span className="block text-sm text-gray-600 mt-1">{item.description}</span>
                    </span>
                    <ArrowRight className="w-5 h-5 text-luxury-purple shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  )
}

export default ContentPage
