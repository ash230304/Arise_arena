import { advancedViz } from '../../lib/advanced-traces'
import { labs } from '../../lib/foundations'
import { algorithms } from '../../lib/traces'
import Arena from '../Arena'
import { notFound } from 'next/navigation'
import { catalog } from '../../lib/catalog'
export default async function Page({
  params,
  searchParams,
}: {
  searchParams: Promise<{ lesson?: string | string[] }>
  params: Promise<{ path?: string[] }>
}) {
  const { path = [] } = await params
  const [route = '', slug] = path
  if (
    route &&
    !'sprint dashboard onboarding login register forgot-password reset-password roadmap learn coding-gym problems playground pattern-radar revision daily-challenge notes bookmarks settings themes profile pricing community admin visualizer foundations analytics achievements'
      .split(' ')
      .includes(route)
  )
    notFound()
  if (route === 'learn' && slug === 'dynamic-programming') {
    if (path.length > 3 || (path[2] && path[2] !== 'playground')) notFound()
    return <Arena route={route} slug={slug} />
  }
  if (
    path.length > 2 ||
    (route === 'sprint' && slug) ||
    (slug &&
      route !== 'admin' &&
      !(
        route === 'foundations'
          ? labs
          : route === 'visualizer'
            ? [...algorithms, ...advancedViz]
            : catalog
      ).some((p) => p.slug === slug))
  )
    notFound()
  const lesson = route === 'visualizer' ? (await searchParams).lesson : undefined
  return <Arena lesson={typeof lesson === 'string' ? lesson : undefined} route={route} slug={slug} />
}
