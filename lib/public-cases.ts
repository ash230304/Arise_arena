// Installed as lib/private.ts on public checkouts. Never award verified solves with empty cases.
import { catalog, type Case } from './catalog.ts'
export const hidden: Case[][] = catalog.map(() => [])
