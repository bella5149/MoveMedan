import type { Access, CollectionConfig, Field } from 'payload'
import { JWTAuthentication } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

const admin: Access = ({ req }) => req.user?.collection === 'admins'
const owner: Access = ({ req }) => req.user?.collection === 'admins' ? true
  : req.user?.collection === 'users' ? { owner: { equals: req.user.id } } : false
const contentAccess = { read: () => true, create: admin, update: admin, delete: admin }
const deny = () => false
const invalidate = () => {
  // CLI seeding has no Next request context. A build always reads the latest content.
  if (!process.env.NEXT_RUNTIME) return
  revalidateTag('movemedan-catalog', { expire: 0 })
  for (const path of ['/', '/belajar', '/rute', '/tantangan', '/pencapaian', '/kalkulator', '/panduan', '/edukasi'])
    revalidatePath(path)
}
const hooks: CollectionConfig['hooks'] = {
  afterChange: [({ doc }) => { invalidate(); return doc }],
  afterDelete: [({ doc }) => { invalidate(); return doc }],
}
const title: Field = { name: 'title', type: 'text', required: true }
const slug: Field = { name: 'slug', type: 'slug', useAsSlug: 'title' }
const badge: Field = { name: 'badge', type: 'text', required: true }

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 7200, useSessions: false, maxLoginAttempts: 8, lockTime: 600000,
    forgotPassword: {
      generateEmailSubject: () => 'Reset Kata Sandi Akun MoveMedan',
      generateEmailHTML: (args) => {
        const token = args?.token ?? ''
        const serverURL =
          args?.req?.payload?.config?.serverURL ||
          process.env.PAYLOAD_PUBLIC_SERVER_URL ||
          'http://localhost:3000'
        const resetUrl = `/reset-password?token=`
        return `
          <div style="font-family: sans-serif; line-height: 1.6; color: #1f2937;">
            <h2>Reset Kata Sandi MoveMedan</h2>
            <p>Kami menerima permintaan untuk mengatur ulang kata sandi akun MoveMedan kamu.</p>
            <p>Klik tautan berikut untuk membuat kata sandi baru:</p>
            <p><a href=""></a></p>
            <p>Jika kamu tidak meminta pengaturan ulang kata sandi, abaikan email ini.</p>
          </div>
        `
      },
    },
    verify: {
      generateEmailSubject: () => 'Verifikasi Email Akun MoveMedan',
      generateEmailHTML: (args) => {
        const token = args?.token ?? ''
        const serverURL =
          args?.req?.payload?.config?.serverURL ||
          process.env.PAYLOAD_PUBLIC_SERVER_URL ||
          'http://localhost:3000'
        const verifyUrl = '__SERVER_URL__/verifikasi-email?token=__TOKEN__'
          .replace('__SERVER_URL__', serverURL)
          .replace('__TOKEN__', token)
        return [
          '<div style="font-family: sans-serif; line-height: 1.6; color: #1f2937;">',
          '<h2>Verifikasi Email MoveMedan</h2>',
          '<p>Terima kasih telah mendaftar di MoveMedan. Aktifkan akun kamu melalui tautan berikut:</p>',
          '<p><a href="' + verifyUrl + '">' + verifyUrl + '</a></p>',
          '<p>Jika kamu tidak merasa mendaftar akun MoveMedan, abaikan email ini.</p>',
          '</div>',
        ].join('')
      },
    },
    strategies: [{
      name: 'movemedan-users-jwt',
      authenticate: async args => {
        const result = await JWTAuthentication(args)
        return { user: result.user?.collection === 'users' ? result.user : null }
      },
    }],
  },
  admin: { useAsTitle: 'name', group: 'Komunitas MoveMedan' },
  access: {
    admin: deny, create: () => true,
    read: ({ req }) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false,
    update: ({ req }) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false, delete: admin,
  },
  fields: [{ name: 'name', type: 'text', required: true, maxLength: 80 }],
}
export const LearningModules: CollectionConfig = {
  slug: 'learning-modules', access: contentAccess, hooks,
  admin: { useAsTitle: 'title', group: 'Pembelajaran' },
  fields: [
    title, slug,
    { name: 'summary', type: 'textarea', required: true },
    { name: 'category', type: 'text', required: true },
    { name: 'minutes', type: 'number', required: true, min: 1, max: 60 },
    { name: 'points', type: 'number', required: true, min: 1, max: 1000 },
    badge,
    { name: 'steps', type: 'array', required: true, minRows: 1, fields: [
      { name: 'title', type: 'text', required: true },
      { name: 'body', type: 'textarea', required: true },
    ] },
    { name: 'question', type: 'text', required: true },
    { name: 'options', type: 'array', required: true, minRows: 2, fields: [
      { name: 'label', type: 'text', required: true },
    ] },
    { name: 'correctIndex', type: 'number', required: true, min: 0,
      access: { read: ({ req }) => req.user?.collection === 'admins' } },
  ],
}
export const MobilityChallenges: CollectionConfig = {
  slug: 'mobility-challenges', access: contentAccess, hooks,
  admin: { useAsTitle: 'title', group: 'Pembelajaran' },
  fields: [
    title, slug, { name: 'summary', type: 'textarea', required: true },
    { name: 'period', type: 'select', required: true, options: ['Harian', 'Mingguan', 'Bulanan'] },
    { name: 'target', type: 'number', required: true, min: 1, max: 31 },
    { name: 'points', type: 'number', required: true, min: 1, max: 2000 }, badge,
  ],
}
export const TransitStops: CollectionConfig = {
  slug: 'transit-stops', access: contentAccess, hooks,
  admin: { useAsTitle: 'title', group: 'Transportasi Medan' },
  fields: [
    title, slug,
    { name: 'code', type: 'text' },
    { name: 'status', type: 'select', required: true, options: ['Referensi sekunder', 'Rencana BRT'] },
    { name: 'source', type: 'text', required: true },
    { name: 'sourceURL', type: 'text', required: true },
    { name: 'checkedAt', type: 'date', required: true },
    { name: 'note', type: 'textarea' },
  ],
}
export const TransitRoutes: CollectionConfig = {
  slug: 'transit-routes', access: contentAccess, hooks,
  admin: { useAsTitle: 'title', group: 'Transportasi Medan' },
  fields: [
    title, slug, { name: 'code', type: 'text', required: true },
    { name: 'service', type: 'text', required: true },
    { name: 'start', type: 'text', required: true }, { name: 'end', type: 'text', required: true },
    { name: 'status', type: 'select', required: true, options: ['Referensi sekunder', 'Arsip layanan', 'Rencana BRT'] },
    { name: 'minutes', type: 'number' },
    { name: 'stops', type: 'relationship', relationTo: 'transit-stops', hasMany: true },
    { name: 'source', type: 'text', required: true },
    { name: 'sourceURL', type: 'text', required: true },
    { name: 'checkedAt', type: 'date', required: true },
    { name: 'note', type: 'textarea', required: true },
  ],
}
export const ActivityEvents: CollectionConfig = {
  slug: 'activity-events',
  admin: { group: 'Komunitas MoveMedan', useAsTitle: 'key' },
  access: {
    read: owner, create: ({ req }) => req.user?.collection === 'users',
    update: deny, delete: deny,
  },
  fields: [
    { name: 'owner', type: 'relationship', relationTo: 'users', required: true, access: { create: deny, update: deny } },
    { name: 'key', type: 'text', required: true, unique: true, index: true, access: { create: deny, update: deny } },
    { name: 'type', type: 'select', required: true, options: ['lesson', 'enroll', 'journey'] },
    { name: 'module', type: 'relationship', relationTo: 'learning-modules' },
    { name: 'challenge', type: 'relationship', relationTo: 'mobility-challenges' },
    { name: 'answer', type: 'number', access: { read: deny, update: deny } },
    { name: 'day', type: 'text', access: { create: deny, update: deny } },
    { name: 'points', type: 'number', access: { create: deny, update: deny } },
    { name: 'target', type: 'number', access: { create: deny, update: deny } },
    { name: 'badge', type: 'text', access: { create: deny, update: deny } },
    { name: 'label', type: 'text', access: { create: deny, update: deny } },
  ],
  hooks: { beforeValidate: [async ({ data, req, operation }) => {
    if (operation !== 'create' || req.user?.collection !== 'users' || !data) throw new Error('Masuk untuk mencatat aktivitas.')
    const idOf = (v: unknown) => typeof v === 'object' && v ? (v as { id: string }).id : v
    const id = idOf(data.type === 'lesson' ? data.module : data.challenge)
    if (!id || !['lesson', 'enroll', 'journey'].includes(data.type)) throw new Error('Aktivitas tidak valid.')
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
    data.owner = req.user.id
    data.day = day
    data.key = `${req.user.id}:${data.type}:${id}${data.type === 'journey' ? `:${day}` : ''}`
    if (data.type === 'lesson') {
      // Trusted validation needs the private answer; never return that field to visitors.
      const lesson = await req.payload.findByID({ collection: 'learning-modules', id: id as string, overrideAccess: true, req })
      if (!Number.isInteger(data.answer) || data.answer !== lesson.correctIndex) throw new Error('Jawaban belum tepat. Baca kembali materi dan coba lagi.')
      data.challenge = null
      data.points = lesson.points; data.badge = lesson.badge; data.label = lesson.title; data.target = 1
    } else {
      const challenge = await req.payload.findByID({ collection: 'mobility-challenges', id: id as string, overrideAccess: false, user: req.user, req })
      data.module = null; data.answer = null
      data.points = challenge.points; data.badge = challenge.badge; data.label = challenge.title; data.target = challenge.target
      if (data.type === 'journey') {
        const enrolled = await req.payload.find({ collection: 'activity-events', overrideAccess: false, user: req.user, req, limit: 1,
          where: { and: [{ type: { equals: 'enroll' } }, { challenge: { equals: id } }, { owner: { equals: req.user.id } }] } })
        if (!enrolled.totalDocs) throw new Error('Ikuti tantangan terlebih dahulu.')
        const snapshot = enrolled.docs[0]
        data.points = snapshot.points; data.target = snapshot.target; data.badge = snapshot.badge; data.label = snapshot.label
        const journeys = await req.payload.count({ collection: 'activity-events', overrideAccess: false, user: req.user, req,
          where: { and: [{ type: { equals: 'journey' } }, { challenge: { equals: id } }, { owner: { equals: req.user.id } }] } })
        if (journeys.totalDocs >= (snapshot.target ?? challenge.target)) throw new Error('Tantangan sudah selesai.')
      }
    }
    return data
  }] },
}
