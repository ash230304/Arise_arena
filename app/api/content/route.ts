import { endpoint, database } from '../../../lib/server'
export const GET = endpoint(async () => {
  const { data, error } = await database().from('problems').select('slug,task,why,trap')
  if (error) throw error
  return Object.fromEntries(data.map(({ slug, ...lesson }) => [slug, lesson]))
})
