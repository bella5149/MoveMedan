import MoveMedan from '@/components/MoveMedan'
import { getMoveCatalog } from '@/lib/move-catalog'

export default async function HomePage() {
  return <MoveMedan catalog={await getMoveCatalog()} />
}
