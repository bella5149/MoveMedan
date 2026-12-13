import { hasAllowedHeaders, json } from '@/lib/api-helpers'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function GET() {
  const user = await appAuth.currentUser()
  if (!user) return json({ error: 'Silakan masuk terlebih dahulu.' }, 401)

  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'activity-events',
    overrideAccess: false,
    user,
    depth: 0,
    limit: 1000,
    where: { owner: { equals: user.id } },
    sort: '-createdAt',
  })
  return json({ events: docs })
}

export async function POST(request: Request) {
  if (!hasAllowedHeaders(request)) {
    return json({ error: 'Permintaan tidak diizinkan.' }, 403)
  }

  try {
    const body = await request.json()
    const payload = await getPayloadClient()

    const user = await appAuth.currentUser()
    if (!user) return json({ error: 'Silakan masuk terlebih dahulu.' }, 401)

    if (
      !['lesson', 'enroll', 'journey'].includes(body.action) ||
      typeof body.id !== 'string' ||
      body.id.length > 128
    ) {
      return json({ error: 'Aktivitas tidak valid.' }, 400)
    }

    const data =
      body.action === 'lesson'
        ? { type: 'lesson' as const, module: body.id, answer: body.answer }
        : { type: body.action as 'enroll' | 'journey', challenge: body.id }

    await payload.create({
      collection: 'activity-events',
      overrideAccess: false,
      user,
      data: { ...data, owner: user.id, key: 'assigned-by-validation-hook' },
    })

    return json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (message.includes('Jawaban belum tepat')) {
      return json({ error: 'Jawaban belum tepat. Pelajari kembali materi, lalu coba lagi.' }, 400)
    }
    if (message.includes('terlebih dahulu') || message.includes('sudah selesai')) {
      return json({ error: message }, 400)
    }
    return json(
      {
        error:
          'Tidak dapat menyimpan. Periksa kredensial atau apakah aktivitas sudah dicatat hari ini, lalu coba lagi.',
      },
      400,
    )
  }
}