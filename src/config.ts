import { z } from 'zod'

// Nothing is read on import, so the seed script needs only MONGODB_URI. Messages never include the values.
const filled = (s: string) => !/[<>]/.test(s)
const mongoUri = z.string({ error: 'is missing' }).trim().min(1, 'is missing')
  .refine(filled, { message: 'still has <placeholders>. Paste your Atlas connection string', abort: true })
  .regex(/^mongodb(\+srv)?:\/\/\S+$/, { message: 'must start with mongodb+srv:// or mongodb://', abort: true })
  .regex(/^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/, 'must name the database: put /orenza before the ?, or MongoDB uses one called "test"')
const optional = z.string().trim().refine(filled, 'still has a <placeholder>. Fill it in, or leave it empty').optional().transform((s) => s || undefined)

const cloudinaryKeys = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'] as const
const liveSites = 'https://orenza-frontend-smoky.vercel.app,https://orenza-admin-alpha.vercel.app'
const localSites = ['http://localhost:3000', 'http://localhost:3001']
const isOrigin = (s: string) => /^https?:\/\//.test(s) && URL.canParse(s) && new URL(s).origin === s
const origins = z.string().optional()
  .transform((s) => (s?.trim() || liveSites).split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean))
  .refine((list) => list.every(isOrigin), 'must be addresses such as https://example.com, separated by commas, with no path')

const schema = z.object({
  PORT: z.string().optional().transform((s) => Number(s || 4000)).refine((n) => Number.isInteger(n) && n >= 0 && n < 65536, 'must be a port number'),
  JWT_SECRET: z.string({ error: 'is missing' }).min(32, 'must be at least 32 characters'),
  ADMIN_EMAIL: z.string({ error: 'is missing' }).trim().min(1, 'is missing'),
  ADMIN_PASSWORD: z.string({ error: 'is missing' }).min(12, 'must be at least 12 characters'),
  MONGODB_URI: mongoUri,
  CORS_ORIGIN: origins,
  CLOUDINARY_CLOUD_NAME: optional,
  CLOUDINARY_API_KEY: optional,
  CLOUDINARY_API_SECRET: optional,
  CLOUDINARY_URL: optional.refine((s) => !s || /^cloudinary:\/\/[^:@/\s]+:[^@/\s]+@[^/?\s]+/.test(s), 'must look like cloudinary://key:secret@cloud'),
}).superRefine((env, ctx) => {
  const missing = cloudinaryKeys.filter((k) => !env[k])
  if (missing.length < cloudinaryKeys.length)
    for (const key of missing) ctx.addIssue({ code: 'custom', path: [key], message: 'is missing. Set all three CLOUDINARY_ keys, or none' })
})

function check<T>(result: z.ZodSafeParseResult<T>, name?: string): T {
  if (result.success) return result.data
  const problems = result.error.issues.map((i) => `  ${name ?? i.path.join('.')} ${i.message}`)
  throw new Error(`Fix these settings (see backend/.env.example):\n${problems.join('\n')}`)
}

export const readMongoUri = (env = process.env) => check(mongoUri.safeParse(env.MONGODB_URI), 'MONGODB_URI')

export function readConfig(env = process.env) {
  const c = check(schema.safeParse(env))
  return {
    port: c.PORT, jwtSecret: c.JWT_SECRET, adminEmail: c.ADMIN_EMAIL, adminPassword: c.ADMIN_PASSWORD,
    corsOrigins: env.NODE_ENV === 'production' ? c.CORS_ORIGIN : [...new Set([...c.CORS_ORIGIN, ...localSites])],
    /** null when Cloudinary is not set up. Empty when only CLOUDINARY_URL is set, which the SDK reads by itself. */
    cloudinary: c.CLOUDINARY_CLOUD_NAME
      ? { cloud_name: c.CLOUDINARY_CLOUD_NAME, api_key: c.CLOUDINARY_API_KEY, api_secret: c.CLOUDINARY_API_SECRET }
      : c.CLOUDINARY_URL ? {} : null,
  }
}
