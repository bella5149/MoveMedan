
import 'server-only'
import { cookies } from 'next/headers'
import { JWTAuthentication } from 'payload'
import { getPayloadClient } from './payload'

export function createAppAuth(appUserCollection: 'users') {
  const publicURL =
    process.env.PAYLOAD_PUBLIC_SERVER_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    ''

  const secure =
    process.env.NODE_ENV === 'production' ||
    publicURL.startsWith('https://')

  const options = {
    httpOnly: true,
    secure,
    sameSite: secure ? ('none' as const) : ('lax' as const),
    partitioned: secure,
    path: '/',
    maxAge: 7200,
  }

  return {
    async currentUser() {
      const token = (await cookies()).get('app-session')?.value

      if (!token) return null

      const payload = await getPayloadClient()

      try {
        const isolatedHeaders = new Headers({
          Authorization: `JWT ${token}`,
        })

        const auth = await payload.auth({
          headers: isolatedHeaders,
        })

        const { user } = auth.user
          ? auth
          : await JWTAuthentication({
              payload,
              headers: isolatedHeaders,
            })

        return user?.collection === appUserCollection ? user : null
      } catch {
        return null
      }
    },

    async login(email: string, password: string) {
      const payload = await getPayloadClient()

      const result = await payload.login({
        collection: appUserCollection,
        overrideAccess: false,
        data: {
          email,
          password,
        },
      })

      if (!result.token) {
        throw new Error('Login gagal.')
      }

      ;(await cookies()).set('app-session', result.token, options)

      return result.user
    },

    async logout() {
      ;(await cookies()).set('app-session', '', {
        ...options,
        maxAge: 0,
      })
    },
  }
}

export const appAuth = createAppAuth('users')
