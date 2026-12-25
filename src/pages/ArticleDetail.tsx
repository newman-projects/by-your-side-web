import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { articlesApi } from '../api/articles'
import Loading from '../components/ui/Loading'
import { Photo } from '../components/ui/motion'
import { formatDateHe } from '../components/ui/page'

export default function ArticleDetail() {
  const { id } = useParams<{ id: string }>()
  const { data: article, isLoading, error } = useQuery({
    queryKey: ['article', id],
    queryFn: () => articlesApi.get(id!),
    enabled: !!id,
  })
  const { data: all } = useQuery({ queryKey: ['articles'], queryFn: articlesApi.list })

  if (isLoading) return <Loading fullScreen />
  if (error || !article) return (
    <div className="wrap py-28 text-center">
      <p className="eyebrow">מאמרים</p>
      <h1 className="h2 mt-3">המאמר לא נמצא</h1>
      <Link to="/articles" className="link inline-block mt-5">חזרה למאמרים</Link>
    </div>
  )

  const words = article.content.split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.round(words / 200))
  const related = (all ?? []).filter(a => a.id !== article.id).slice(0, 3)

  return (
    <article>
      <header className="wrap max-w-[860px] pt-10 pb-8">
        <Link to="/articles" className="meta inline-flex items-center gap-1.5 hover:text-brand"><ArrowRight size={14} />כל המאמרים</Link>
        <p className="meta mt-6">{formatDateHe(article.created_at)} · {minutes} דקות קריאה</p>
        <h1 className="display mt-3 !text-[clamp(2rem,4.5vw,3.25rem)]">{article.title}</h1>
        {article.subtitle && <p className="lead text-muted mt-5">{article.subtitle}</p>}
      </header>

      <div className="wrap max-w-[1060px]">
        <Photo src={article.image_url} alt={article.title} style={{ height: 'clamp(260px, 42vw, 460px)' }} />
      </div>

      <div className="wrap max-w-[700px] py-12 text-[1.125rem] leading-[1.85]">
        {article.content.split('\n').map((para, i) => para.trim() ? <p key={i} className="mb-5">{para}</p> : null)}
      </div>

      <div className="wrap max-w-[700px]">
        <div className="dark rounded-xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div><h2 className="h3 text-white">זקוקים לעזרה?</h2><p className="text-[#c9d3e1] mt-1">שיחת היכרות ראשונה ללא עלות.</p></div>
          <Link to="/contact" className="btn btn-warm">יצירת קשר</Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <h2 className="h2 mb-6">עוד מאמרים</h2>
            <div className="rule-top">
              {related.map(a => (
                <Link key={a.id} to={`/articles/${a.id}`} className="index-row md:!grid-cols-[1fr_auto]">
                  <div><p className="meta">{formatDateHe(a.created_at, { day: 'numeric', month: 'long' })}</p><h3 className="h3 mt-1">{a.title}</h3></div>
                  <span className="go">לקריאה ←</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
