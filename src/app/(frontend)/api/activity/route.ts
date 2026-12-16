import { hasAllowedHeaders, json } from '@/lib/api-helpers'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return json({ error: 'Silakan masuk terlebih dahulu.' }, 401)
  return json({ error: 'Gunakan endpoint /api/move untuk data aktivitas.' }, 410)
}

export async function POST(request: Request) {
  if (!hasAllowedHeaders(request)) {
    return json({ error: 'Permintaan tidak diizinkan.' }, 403)
  }
  return json(
    {
      error:
        bodyActionHint(),
    },
    400,
  )
}

function bodyActionHint() {
  return 'Gunakan /api/move untuk materi & tantangan, atau verifikasi QR/foto untuk perjalanan.'
}
