// Local-only Supabase Auth, PostgREST and private mail sink. No hosted resources.
import { execFileSync, spawn } from 'node:child_process'
import { randomBytes, createHmac } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer, request } from 'node:http'
import { SMTPServer } from 'smtp-server'
process.umask(0o077)
const root = resolve('.arena-auth'),
  bin = root + '/bin',
  host = '127.0.0.1',
  gateway = 'http://' + host + ':54381',
  site = process.env.ARENA_URL || 'http://127.0.0.1:3177'
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(site)) throw Error('Use a loopback ARENA_URL')
if (!existsSync(bin + '/auth')) throw Error('Run npm run auth:install first')
const keyFile = root + '/keys.json'
const random = () => randomBytes(36).toString('hex')
if (!existsSync(keyFile))
  writeFileSync(
    keyFile,
    JSON.stringify({ jwt: random(), pg: random(), auth: random(), rest: random() }),
    { flag: 'wx' },
  )
const keys = JSON.parse(readFileSync(keyFile, 'utf8'))
function jwt(role) {
  const encode = (v) => Buffer.from(JSON.stringify(v)).toString('base64url')
  const body =
    encode({ alg: 'HS256', typ: 'JWT' }) + '.' + encode({ role, iss: 'supabase', exp: 2145916800 })
  return body + '.' + createHmac('sha256', keys.jwt).update(body).digest('base64url')
}
const envFile = '.env.development.local'
const envText =
  [
    '# Managed by Arise local auth',
    'NEXT_PUBLIC_SUPABASE_URL=' + gateway,
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=' + jwt('anon'),
    'SUPABASE_SERVICE_ROLE_KEY=' + jwt('service_role'),
    'NEXT_PUBLIC_LOCAL_ACCOUNTS=true',
  ].join('\n') + '\n'
if (existsSync(envFile) && readFileSync(envFile, 'utf8') !== envText)
  throw Error('Existing dev environment file left untouched. Check account configuration.')
if (
  existsSync('.env.local') &&
  /^\s*(NEXT_PUBLIC_SUPABASE|SUPABASE_SERVICE_ROLE)/m.test(readFileSync('.env.local', 'utf8'))
)
  throw Error('An existing Supabase configuration takes precedence. Use it instead.')
const pg = root + '/pg'
const run = (cmd, args, env = {}) =>
  execFileSync(cmd, args, {
    cwd: root,
    env: { PATH: process.env.PATH, HOME: process.env.HOME, LANG: 'en_US.UTF-8', ...env },
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'inherit'],
  })
if (!existsSync(pg + '/PG_VERSION')) {
  writeFileSync(root + '/pg-password', keys.pg + '\n')
  run('initdb', ['-U', 'postgres', '-A', 'scram-sha-256', '--pwfile=' + root + '/pg-password', '-D', pg])
}
let started = false,
  stopping = false
const children = []
function stop(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) child.kill('SIGTERM')
  if (started) run('pg_ctl', ['-D', pg, '-m', 'fast', 'stop'])
  process.exit(code)
}
process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())
process.on('uncaughtException', (e) => {
  console.error(e.message.replaceAll(keys.auth, '[redacted]').replaceAll(keys.rest, '[redacted]'))
  stop(1)
})
run('pg_ctl', ['-D', pg, '-l', root + '/pg.log', '-o', '-k /tmp -h 127.0.0.1 -p 54382', 'start'])
started = true
const sql = (statement) =>
  execFileSync(
    'psql',
    [
      '-X',
      '-v',
      'ON_ERROR_STOP=1',
      '-h',
      host,
      '-p',
      '54382',
      '-U',
      'postgres',
      '-d',
      'postgres',
      '-Atq',
    ],
    {
      env: { ...process.env, PGPASSWORD: keys.pg },
      input: statement,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'inherit'],
    },
  ).trim()
if (!sql("select 1 from pg_roles where rolname='arena_auth'"))
  sql(`begin;
create role anon;
create role authenticated;
create role service_role bypassrls;
create role arena_auth login password '${keys.auth}';
create role arena_rest login noinherit password '${keys.rest}';
grant anon,authenticated,service_role to arena_rest;
create schema auth authorization arena_auth;
alter role arena_auth set search_path=auth,public;
create extension if not exists pgcrypto;
commit;`)
const db = (user, key) =>
  'postgres://arena_' + user + ':' + key + '@127.0.0.1:54382/postgres?sslmode=disable'
const authEnv = {
  GOTRUE_API_HOST: host,
  GOTRUE_API_PORT: '54383',
  PORT: '54383',
  API_EXTERNAL_URL: gateway + '/auth/v1',
  GOTRUE_DB_DRIVER: 'postgres',
  GOTRUE_DB_DATABASE_URL: db('auth', keys.auth),
  GOTRUE_DB_NAMESPACE: 'auth',
  GOTRUE_DB_MIGRATIONS_PATH: bin + '/migrations',
  GOTRUE_SITE_URL: site,
  GOTRUE_URI_ALLOW_LIST: site + '/**',
  GOTRUE_JWT_SECRET: keys.jwt,
  GOTRUE_JWT_EXP: '3600',
  GOTRUE_JWT_AUD: 'authenticated',
  GOTRUE_JWT_DEFAULT_GROUP_NAME: 'authenticated',
  GOTRUE_JWT_ADMIN_ROLES: 'service_role',
  GOTRUE_EXTERNAL_EMAIL_ENABLED: 'true',
  GOTRUE_MAILER_AUTOCONFIRM: 'true',
  GOTRUE_PASSWORD_MIN_LENGTH: '8',
  GOTRUE_SMTP_HOST: host,
  GOTRUE_SMTP_PORT: '54385',
  GOTRUE_SMTP_ADMIN_EMAIL: 'arena@localhost.test',
  GOTRUE_SMTP_SENDER_NAME: 'Arise Arena',
  GOTRUE_MAILER_URLPATHS_RECOVERY: '/auth/v1/verify',
  GOTRUE_SMTP_MAX_FREQUENCY: '1s',
  GOTRUE_RATE_LIMIT_EMAIL_SENT: '30',
  GOTRUE_LOG_LEVEL: 'error',
}
run(bin + '/auth', ['migrate'], authEnv)
if (!sql("select to_regclass('public.profiles')"))
  sql(readFileSync('supabase/migrations/001_beta.sql', 'utf8'))
sql(readFileSync('supabase/migrations/002_sync.sql', 'utf8'))
sql(readFileSync('supabase/seed.sql', 'utf8'))
function launch(command, env) {
  const child = spawn(bin + '/' + command, [], {
    cwd: bin,
    env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env },
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  children.push(child)
  child.once('exit', () => {
    if (!stopping) {
      console.error(command + ' stopped')
      stop(1)
    }
  })
}
mkdirSync(root + '/mail', { recursive: true })
const mail = new SMTPServer({
  disabledCommands: ['STARTTLS', 'AUTH'],
  authOptional: true,
  disableReverseLookup: true,
  size: 256000,
  onData(stream, session, cb) {
    const chunks = []
    stream.on('data', (chunk) => chunks.push(chunk))
    stream.on('end', () => {
      const path = root + '/mail/' + Date.now() + '.eml'
      writeFileSync(path, Buffer.concat(chunks))
      const files = readdirSync(root + '/mail').filter((x) => /^\d+\.eml$/.test(x))
      console.log('Local mail saved to ' + path + ' (' + files.length + ' total)')
      cb()
    })
  },
})
mail.listen(54385, host)
launch('auth', authEnv)
launch('postgrest', {
  DYLD_LIBRARY_PATH: run('pg_config', ['--libdir']).trim(),
  PGRST_DB_URI: db('rest', keys.rest),
  PGRST_DB_ANON_ROLE: 'anon',
  PGRST_DB_SCHEMAS: 'public',
  PGRST_JWT_SECRET: keys.jwt,
  PGRST_SERVER_HOST: host,
  PGRST_SERVER_PORT: '54384',
  PGRST_LOG_LEVEL: 'error',
})
const server = createServer((req, res) => {
  const origin = req.headers.origin
  if (req.headers.host !== '127.0.0.1:54381' || (origin && origin !== site && origin !== gateway)) {
    res.writeHead(403).end()
    return
  }
  const isAuth = req.url.startsWith('/auth/v1/')
  if (!isAuth && !req.url.startsWith('/rest/v1/')) {
    res.writeHead(404).end()
    return
  }
  if (req.method === 'OPTIONS') {
    res
      .writeHead(204, {
        'Access-Control-Allow-Origin': site,
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers':
          'authorization,apikey,x-client-info,content-type,x-supabase-api-version',
      })
      .end()
    return
  }
  const headers = { ...req.headers, host: '127.0.0.1:54381' }
  const proxy = request(
    { host, port: isAuth ? 54383 : 54384, method: req.method, path: req.url.slice(8), headers },
    (response) => {
      res.writeHead(response.statusCode, { ...response.headers, 'access-control-allow-origin': site })
      response.pipe(res)
    },
  )
  proxy.on('error', () => res.writeHead(503).end())
  req.pipe(proxy)
})
server.listen(54381, host, () => {
  if (!existsSync(envFile)) writeFileSync(envFile, envText, { flag: 'wx' })
  console.log('Local Supabase gateway ' + gateway + ' for ' + site)
})
