
import path from 'path'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'

import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import {
  Users,
  LearningModules,
  MobilityChallenges,
  TransitStops,
  TransitRoutes,
  ActivityEvents,
} from './collections/MoveMedan'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  secret:
    process.env.PAYLOAD_SECRET ||
    'movemedan-local-development-secret-change-before-production',

  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000',

  // Memindahkan dashboard Payload CMS ke /cms
  routes: {
    admin: '/cms',
  },

  // PostgreSQL Supabase
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
      max: 1,
    },
  }),

  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || 'noreply@movemedan.id',
        defaultFromName: 'MoveMedan',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          auth: {
            user: process.env.SMTP_USER || '',
            pass: process.env.SMTP_PASS || '',
          },
        },
      })
    : nodemailerAdapter(),

  admin: {
    user: Admins.slug,
    constrainWidth: true,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },

  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: {
      en: adminLanguage,
    },
  },

  collections: [
    Admins,
    Media,
    Folders,
    Tags,
    Users,
    LearningModules,
    MobilityChallenges,
    TransitStops,
    TransitRoutes,
    ActivityEvents,
  ],

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },

  plugins: [mcpPlugin({})],
})
