import { hasAllowedHeaders, json, validateName } from '@/lib/api-helpers'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Mengambil profil pengguna yang sedang login melalui Supabase Auth.
export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return json({ error: 'Sesi login tidak ditemukan. Silakan masuk kembali.' }, 401)
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .eq('id', user.id)
      .maybeSingle()

    if (profileError) {
      return json({ error: 'Gagal mengambil informasi profil.' }, 500)
    }

    return json({
      user: {
        id: user.id,
        name:
          profile?.full_name ||
          user.user_metadata?.full_name ||
          user.email?.split('@')[0] ||
          'Pengguna',
        email: profile?.email || user.email || '',
        role: profile?.role || 'user',
        createdAt: user.created_at || null,
      },
    })
  } catch {
    return json({ error: 'Tidak dapat memuat profil. Silakan coba lagi.' }, 500)
  }
}

export async function PATCH(request: Request) {
  if (!hasAllowedHeaders(request)) {
    return json({ error: 'Permintaan tidak diizinkan.' }, 403)
  }

  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return json({ error: 'Sesi login tidak ditemukan. Silakan masuk kembali.' }, 401)
    }

    const body = await request.json()
    const hasPasswordFields =
      body?.action === 'password' ||
      typeof body?.currentPassword === 'string' ||
      typeof body?.newPassword === 'string'

    if (hasPasswordFields) {
      const currentPassword =
        typeof body?.currentPassword === 'string' ? body.currentPassword : ''
      const newPassword =
        typeof body?.newPassword === 'string' ? body.newPassword : ''

      if (!currentPassword) {
        return json({ error: 'Kata sandi lama wajib diisi.' }, 400)
      }

      if (newPassword.length < 8 || newPassword.length > 128) {
        return json({ error: 'Kata sandi baru harus 8-128 karakter.' }, 400)
      }

      const email = user.email
      if (!email) {
        return json({ error: 'Akun tidak memiliki email valid.' }, 400)
      }

      // Verifikasi kata sandi lama dengan Supabase Auth.
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email,
        password: currentPassword,
      })

      if (verifyError) {
        return json({ error: 'Kata sandi lama tidak sesuai.' }, 400)
      }

      const { error: passwordError } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (passwordError) {
        return json({ error: 'Kata sandi baru gagal diperbarui. Silakan coba lagi.' }, 400)
      }

      return json({ ok: true, message: 'Kata sandi berhasil diperbarui.' })
    }

    const nameCheck = validateName(body?.name)
    if (!nameCheck.ok) {
      return json({ error: nameCheck.error }, 400)
    }

    const { data: updatedProfile, error: updateError } = await supabase
      .from('profiles')
      .update({ full_name: nameCheck.name })
      .eq('id', user.id)
      .select('id, full_name, email, role')
      .single()

    if (updateError || !updatedProfile) {
      return json(
        { error: 'Nama profil gagal diperbarui. Periksa izin akses tabel profiles.' },
        400,
      )
    }

    const { error: metadataError } = await supabase.auth.updateUser({
      data: { full_name: nameCheck.name, name: nameCheck.name },
    })

    if (metadataError) {
      return json({ error: 'Nama profil tersimpan, tetapi metadata akun gagal diperbarui.' }, 400)
    }

    return json({
      ok: true,
      user: {
        id: updatedProfile.id,
        name: updatedProfile.full_name,
        email: updatedProfile.email || user.email || '',
      },
    })
  } catch {
    return json({ error: 'Tidak dapat memperbarui profil. Silakan coba lagi.' }, 500)
  }
}
