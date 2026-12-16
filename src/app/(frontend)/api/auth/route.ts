
import {
  hasAllowedHeaders,
  json,
  validateCredentials,
  validateName,
} from '@/lib/api-helpers'
import { createClient } from '@/lib/supabase/server'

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
  const timestamps = (rateLimitStore.get(ip) ?? []).filter(
    (ts) => ts > windowStart,
  )

  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateLimitStore.set(ip, timestamps)
    return true
  }

  timestamps.push(now)
  rateLimitStore.set(ip, timestamps)
  return false
}

export async function GET() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    return json({ user: null })
  }

  return json({
    user: {
      id: data.user.id,
      name:
        data.user.user_metadata?.full_name ||
        data.user.email?.split('@')[0] ||
        'Pengguna',
    },
  })
}

export async function POST(request: Request) {
  if (!hasAllowedHeaders(request)) {
    return json({ error: 'Permintaan tidak diizinkan.' }, 403)
  }

  try {
    const body = await request.json()
    const supabase = await createClient()

    if (body.action === 'logout') {
      const { error } = await supabase.auth.signOut()

      if (error) {
        return json({ error: 'Gagal keluar dari akun.' }, 400)
      }

      return json({ ok: true })
    }

    if (body.action === 'resend-verification') {
      const clientIp = getClientIp(request)

      if (isRateLimited(clientIp)) {
        return json(
          { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' },
          429,
        )
      }

      const email =
        typeof body.email === 'string'
          ? body.email.trim().toLowerCase()
          : ''

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        return json({ error: 'Gunakan alamat email yang valid.' }, 400)
      }

      const origin = new URL(request.url).origin

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
        },
      })

      if (error) {
        return json(
          {
            error:
              'Gagal mengirim ulang email verifikasi. Coba beberapa saat lagi.',
          },
          400,
        )
      }

      return json({
        ok: true,
        message:
          'Jika email terdaftar dan belum terverifikasi, tautan verifikasi baru telah dikirim.',
      })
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

        const origin = new URL(request.url).origin

        const { data, error } = await supabase.auth.signUp({
          email: creds.email,
          password: creds.password,
          options: {
            emailRedirectTo: `${origin}/auth/callback`,
            data: {
              full_name: nameCheck.name,
            },
          },
        })

        if (error) {
          if (
            error.message.toLowerCase().includes('already registered') ||
            error.message.toLowerCase().includes('already exists')
          ) {
            return json(
              {
                error:
                  'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.',
              },
              409,
            )
          }

          return json(
            { error: 'Registrasi gagal. Periksa data dan coba lagi.' },
            400,
          )
        }

        if (data.session) {
          return json({
            ok: true,
            role: 'user',
            redirectTo: '/',
          })
        }

        return json({
          ok: true,
          needsVerification: true,
          message:
            'Akun berhasil dibuat! Cek kotak masuk email kamu untuk verifikasi sebelum masuk.',
        })
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: creds.email,
        password: creds.password,
      })

      if (error || !data.user) {
        return json(
          {
            error:
              'Email atau kata sandi salah, atau email kamu belum diverifikasi.',
          },
          401,
        )
      }

      // Ambil role langsung dari database.
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profileError) {
        await supabase.auth.signOut()

        return json(
          { error: 'Gagal memeriksa hak akses akun. Silakan coba lagi.' },
          500,
        )
      }

      const role = profile?.role === 'admin' ? 'admin' : 'user'

      return json({
        ok: true,
        role,
        redirectTo: role === 'admin' ? '/admin' : '/',
      })
    }

    return json({ error: 'Aksi autentikasi tidak valid.' }, 400)
  } catch {
    return json(
      {
        error: 'Terjadi kesalahan pada server. Silakan coba lagi.',
      },
      500,
    )
  }
}
