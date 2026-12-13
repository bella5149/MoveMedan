import { hasAllowedHeaders, json, validateName } from '@/lib/api-helpers'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function PATCH(request: Request) {
  if (!hasAllowedHeaders(request)) {
    return json({ error: 'Permintaan tidak diizinkan.' }, 403)
  }

  try {
    const user = await appAuth.currentUser()
    if (!user) {
      return json({ error: 'Silakan masuk terlebih dahulu.' }, 401)
    }

    const body = await request.json()
    const payload = await getPayloadClient()

    const hasPasswordFields =
      body?.action === 'password' ||
      typeof body?.currentPassword === 'string' ||
      typeof body?.newPassword === 'string'

    if (hasPasswordFields) {
      const currentPassword =
        typeof body?.currentPassword === 'string' ? body.currentPassword : ''
      const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : ''

      if (!currentPassword) {
        return json({ error: 'Kata sandi lama wajib diisi.' }, 400)
      }

      if (newPassword.length < 8 || newPassword.length > 128) {
        return json({ error: 'Kata sandi baru harus 8-128 karakter.' }, 400)
      }

      const userEmail = typeof user.email === 'string' ? user.email : ''
      if (!userEmail) {
        return json({ error: 'Akun tidak memiliki email valid.' }, 400)
      }

      try {
        await payload.login({
          collection: 'users',
          overrideAccess: false,
          data: {
            email: userEmail,
            password: currentPassword,
          },
        })
      } catch {
        return json({ error: 'Kata sandi lama tidak sesuai.' }, 400)
      }

      await payload.update({
        collection: 'users',
        id: user.id,
        overrideAccess: false,
        user,
        data: {
          password: newPassword,
        },
      })

      await appAuth.logout()
      return json({ ok: true, loggedOut: true })
    }

    const nameCheck = validateName(body?.name)
    if (!nameCheck.ok) {
      return json({ error: nameCheck.error }, 400)
    }

    const updated = await payload.update({
      collection: 'users',
      id: user.id,
      overrideAccess: false,
      user,
      data: {
        name: nameCheck.name,
      },
    })

    return json({
      ok: true,
      user: {
        id: updated.id,
        name: updated.name,
      },
    })
  } catch {
    return json({ error: 'Tidak dapat memperbarui profil. Silakan coba lagi.' }, 400)
  }
}