import { hasAllowedHeaders, json, validateCredentials, validateName } from '@/lib/api-helpers'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 10
const rateLimitStore = new Map<string, number[]>()

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim()
    if (firstIp) return firstIp
  }
  return 'unknown'
}

function isRateLimited(ip: string, now = Date.now()): boolean {
  const windowStart = now - RATE_LIMIT_WINDOW_MS
  const timestamps = (rateLimitStore.get(ip) ?? []).filter((ts) => ts > windowStart)

  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateLimitStore.set(ip, timestamps)
    return true
  }

  timestamps.push(now)
  rateLimitStore.set(ip, timestamps)
  return false
}

export async function GET() {
  const user = await appAuth.currentUser()
  if (!user) return json({ user: null })
  return json({ user: { id: user.id, name: user.name } })
}

export async function POST(request: Request) {
  if (!hasAllowedHeaders(request)) {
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
      const clientIp = getClientIp(request)
      if (isRateLimited(clientIp)) {
        return json(
          { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' },
          429,
        )
      }

      const creds = validateCredentials(body.email, body.password)
      if (!creds.ok) {
        return json({ error: creds.error }, 400)
      }

      if (body.action === 'signup') {
        const nameCheck = validateName(body.name)
        if (!nameCheck.ok) {
          return json({ error: nameCheck.error }, 400)
        }

        const existing = await payload.find({
          collection: 'users',
          overrideAccess: true,
          where: { email: { equals: creds.email } },
          limit: 1,
        })

        if (existing.docs.length > 0) {
          return json(
            { error: 'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.' },
            409,
          )
        }

        await payload.create({
          collection: 'users',
          overrideAccess: false,
          data: { email: creds.email, password: creds.password, name: nameCheck.name },
        })

        return json({ ok: true, needsVerification: true })
      }

      const foundUsers = await payload.find({
        collection: 'users',
        overrideAccess: true,
        where: { email: { equals: creds.email } },
        limit: 1,
      })

      const targetUser = foundUsers.docs[0] as { _verified?: boolean } | undefined
      if (targetUser && targetUser._verified === false) {
        return json(
          { error: 'Verifikasi email dulu. Cek kotak masuk kamu.' },
          403,
        )
      }

      await appAuth.login(creds.email, creds.password)
      return json({ ok: true })
    }

    return json({ error: 'Aksi autentikasi tidak valid.' }, 400)
  } catch {
    return json(
      {
        error:
          'Tidak dapat menyimpan. Periksa kredensial atau apakah aktivitas sudah dicatat hari ini, lalu coba lagi.',
      },
      400,
    )
  }
}