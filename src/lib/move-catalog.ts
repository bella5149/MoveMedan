import { unstable_cache } from 'next/cache'
import { getPayloadClient } from './payload'

export const getMoveCatalog = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const [modules, challenges, routes, stops] = await Promise.all([
    payload.find({ collection: 'learning-modules', overrideAccess: false, limit: 100, sort: 'createdAt' }),
    payload.find({ collection: 'mobility-challenges', overrideAccess: false, limit: 100, sort: 'createdAt' }),
    payload.find({ collection: 'transit-routes', overrideAccess: false, limit: 100, depth: 1, sort: 'code' }),
    payload.find({ collection: 'transit-stops', overrideAccess: false, limit: 100, sort: 'title' }),
  ])
  return { modules: modules.docs, challenges: challenges.docs, routes: routes.docs, stops: stops.docs }
}, ['movemedan-catalog-v1'], { tags: ['movemedan-catalog'], revalidate: 30 })
export type MoveCatalog = Awaited<ReturnType<typeof getMoveCatalog>>
