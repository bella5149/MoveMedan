import MoveMedan from '@/components/MoveMedan'
import { getMoveCatalog } from '@/lib/move-catalog'

export const dynamicParams = false

export function generateStaticParams() {
  return [
    'belajar',
    'rute',
    'kalkulator',
    'tantangan',
    'pencapaian',
    'panduan',
    'edukasi',
    'profil',
  ].map(view => ({ view }))
}

export default async function MovePage({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params
  return <MoveMedan key={view} view={view} catalog={await getMoveCatalog()} />
}
