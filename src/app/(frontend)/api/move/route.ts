import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })

export async function GET() {
  const user = await appAuth.currentUser()
  if (!user) return json({ user: null, events: [] })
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
  return json({ user: { id: user.id, name: user.name }, events: docs })
}

export async function POST(request: Request) {
  if (
    request.headers.get('x-movemedan') !== '1' ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  ) {
    return json({ error: 'Permintaan tidak diizinkan.' }, 403)
  }

  try {
    const body = await request.json()
    const payload = await getPayloadClient()

    if (body.action === 'logout') {
      await appAuth.logout()
      return json({ ok: true })
    }

    if (body.action === 'login' || body.action === 'signup') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      const password = typeof body.password === 'string' ? body.password : ''

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 8 || password.length > 128) {
        return json({ error: 'Gunakan email valid dan kata sandi 8-128 karakter.' }, 400)
      }

      if (body.action === 'signup') {
        const name = typeof body.name === 'string' ? body.name.trim() : ''
        if (!name || name.length > 80) {
          return json({ error: 'Nama wajib diisi, maksimal 80 karakter.' }, 400)
        }

        const existing = await payload.find({
          collection: 'users',
          overrideAccess: true,
          where: { email: { equals: email } },
          limit: 1,
        })

        if (existing.docs.length > 0) {
          return json({ error: 'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.' }, 409)
        }

        await payload.create({
          collection: 'users',
          overrideAccess: false,
          data: { email, password, name },
        })
      }

      await appAuth.login(email, password)
      return json({ ok: true })
    }

    const user = await appAuth.currentUser()
    if (!user) return json({ error: 'Silakan masuk terlebih dahulu.' }, 401)

    if (!['lesson', 'enroll', 'journey'].includes(body.action) || typeof body.id !== 'string' || body.id.length > 128) {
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
