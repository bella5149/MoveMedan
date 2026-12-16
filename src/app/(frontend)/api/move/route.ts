
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const json = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  })

function parseContent(value: unknown): Record<string, any> {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return {}
    }
  }

  return value && typeof value === 'object'
    ? value as Record<string, any>
    : {}
}

function relation(value: any) {
  return Array.isArray(value) ? value[0] : value
}

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: authData, error: authError } =
      await supabase.auth.getUser()

    if (authError || !authData.user) {
      return json({ user: null, events: [] })
    }

    const userId = authData.user.id

    const [
      profileResult,
      lessonResult,
      challengeResult,
      journeyResult,
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('full_name')
        .eq('id', userId)
        .maybeSingle(),

      supabase
        .from('lesson_progress')
        .select(`
          id,
          module_id,
          completed_at,
          points_earned,
          learning_modules (
            title,
            content
          )
        `)
        .eq('user_id', userId)
        .eq('is_completed', true),

      supabase
        .from('user_challenges')
        .select(`
          id,
          challenge_id,
          status,
          started_at,
          completed_at,
          points_earned,
          challenges (
            title,
            points_reward,
            content
          )
        `)
        .eq('user_id', userId),

      supabase
        .from('challenge_journeys')
        .select('id, challenge_id, journey_date, created_at')
        .eq('user_id', userId),
    ])

    const errors = [
      profileResult.error,
      lessonResult.error,
      challengeResult.error,
      journeyResult.error,
    ].filter(Boolean)

    if (errors.length) {
      console.error('MoveMedan GET error:', errors)
      return json(
        { error: 'Gagal memuat progres akun.' },
        500
      )
    }

    const events: any[] = []

    // Riwayat pembelajaran
    for (const item of lessonResult.data ?? []) {
      const module = relation(item.learning_modules)
      const content = parseContent(module?.content)

      events.push({
        id: `lesson-${item.id}`,
        type: 'lesson',
        module: item.module_id,
        challenge: null,
        createdAt: item.completed_at ?? '',
        points: item.points_earned ?? 0,
        badge: content.badge ?? '',
        label: module?.title ?? 'Materi pembelajaran',
        target: 1,
      })
    }

    // Riwayat tantangan yang diikuti
    for (const item of challengeResult.data ?? []) {
      const challenge = relation(item.challenges)
      const content = parseContent(challenge?.content)

      events.push({
        id: `enroll-${item.id}`,
        type: 'enroll',
        module: null,
        challenge: item.challenge_id,
        createdAt: item.started_at ?? '',
        points: challenge?.points_reward ?? 0,
        badge: content.badge ?? '',
        label: challenge?.title ?? 'Tantangan MoveMedan',
        target: Number(content.target ?? 1),
        status: item.status,
      })
    }

    // Riwayat perjalanan yang sudah tersimpan
    for (const item of journeyResult.data ?? []) {
      events.push({
        id: `journey-${item.id}`,
        type: 'journey',
        module: null,
        challenge: item.challenge_id,
        day: item.journey_date,
        createdAt: item.created_at ?? '',
        points: 0,
        badge: '',
        label: 'Perjalanan tercatat',
        target: 1,
      })
    }

    events.sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt))
    )

    return json({
      user: {
        id: userId,
        name:
          profileResult.data?.full_name ||
          authData.user.user_metadata?.full_name ||
          authData.user.email?.split('@')[0] ||
          'Pengguna',
      },
      events,
    })
  } catch (error) {
    console.error('MoveMedan GET error:', error)

    return json(
      { error: 'Gagal memuat data akun.' },
      500
    )
  }
}

export async function POST(request: Request) {
  if (
    request.headers.get('x-movemedan') !== '1' ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  ) {
    return json(
      { error: 'Permintaan tidak diizinkan.' },
      403
    )
  }

  try {
    const body = await request.json()
    const supabase = await createClient()

    // Logout
    if (body.action === 'logout') {
      const { error } = await supabase.auth.signOut()

      if (error) {
        return json(
          { error: 'Gagal keluar dari akun.' },
          400
        )
      }

      return json({ ok: true })
    }

    // Login dan signup menggunakan API autentikasi tersendiri
    if (
      body.action === 'login' ||
      body.action === 'signup'
    ) {
      return json(
        { error: 'Gunakan endpoint autentikasi /api/auth.' },
        400
      )
    }

    // Periksa autentikasi pengguna
    const { data: authData, error: authError } =
      await supabase.auth.getUser()

    if (authError || !authData.user) {
      return json(
        { error: 'Silakan masuk terlebih dahulu.' },
        401
      )
    }

    // Hanya pembelajaran dan pendaftaran tantangan
    // yang diperbolehkan melalui endpoint ini.
    if (
      !['lesson', 'enroll'].includes(body.action) ||
      typeof body.id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)
    ) {
      return json(
        {
          error:
            body.action === 'journey'
              ? 'Pencatatan perjalanan harus melalui verifikasi foto, GPS, dan QR Code.'
              : 'Aktivitas tidak valid.',
        },
        400
      )
    }

    // Validasi jawaban kuis
    if (
      body.action === 'lesson' &&
      (
        !Number.isInteger(body.answer) ||
        body.answer < 0
      )
    ) {
      return json(
        { error: 'Pilihan jawaban tidak valid.' },
        400
      )
    }

    // Simpan aktivitas melalui RPC Supabase
    const { data, error } = await supabase.rpc(
      'record_movemedan_activity',
      {
        p_action: body.action,
        p_id: body.id,
        p_answer_index:
          body.action === 'lesson'
            ? body.answer
            : null,
      }
    )

    if (error) {
      console.error(
        'MoveMedan activity error:',
        error
      )

      const message = error.message || ''

      if (
        message.includes('Jawaban belum tepat') ||
        message.includes('sudah diselesaikan') ||
        message.includes('sudah mengikuti') ||
        message.includes('Perjalanan hari ini sudah dicatat') ||
        message.includes('Ikuti tantangan terlebih dahulu') ||
        message.includes('tidak ditemukan')
      ) {
        return json({ error: message }, 400)
      }

      return json(
        {
          error:
            'Tidak dapat menyimpan aktivitas. Silakan coba lagi.',
        },
        400
      )
    }

    return json(data ?? { ok: true })
  } catch (error) {
    console.error('MoveMedan POST error:', error)

    return json(
      { error: 'Terjadi kesalahan. Silakan coba lagi.' },
      500
    )
  }
}
