import { api, ApiError } from './client'
import { merge } from './merge'
import { initial, State } from './progress'
type Snapshot = { state: State | null; revision: number; admin: boolean; xp: number }
type Pending = { base: State; revision: number; next: State; stamp: string }
export type SyncStatus = 'Saved' | 'Saving…' | 'Retry sync' | 'Resolve changes'
export const pendingKey = (uid: string) => 'arena:outbox:' + uid
export function clearAccount(uid: string) {
  for (const key of [pendingKey(uid), 'pending' + uid, 'arena' + uid]) localStorage.removeItem(key)
}
export class Sync {
  base: State
  revision: number
  pending?: Pending
  timer?: ReturnType<typeof setTimeout>
  busy?: Promise<boolean>
  conflict?: Snapshot
  closed = false
  constructor(
    public uid: string,
    data: Snapshot,
    public update: (state: State) => void,
    public status: (label: SyncStatus) => void,
  ) {
    this.base = data.state ?? initial
    this.revision = data.revision
    const cached = localStorage.getItem(pendingKey(uid))
    if (cached) this.pending = JSON.parse(cached)
    else if (localStorage.getItem('pending' + uid) && localStorage.getItem('arena' + uid)) {
      this.pending = {
        base: initial,
        revision: 0,
        next: JSON.parse(localStorage.getItem('arena' + uid)!),
        stamp: crypto.randomUUID(),
      }
    }
    if (this.pending && this.pending.revision !== data.revision) this.reconcile(data)
  }
  reconcile(snapshot: Snapshot, choice?: 'local' | 'remote') {
    const edit = this.pending!
    const { result, conflicts } = merge(
      edit.base,
      edit.next,
      snapshot.state ?? initial,
      choice === 'local',
    )
    if (conflicts.length && !choice) {
      this.conflict = snapshot
      this.status('Resolve changes')
      return false
    }
    this.conflict = undefined
    this.base = snapshot.state ?? initial
    this.revision = snapshot.revision
    this.record(result)
    this.update(result)
    return true
  }
  record(next: State) {
    this.pending = { base: this.base, revision: this.revision, next, stamp: crypto.randomUUID() }
    try {
      localStorage.setItem(pendingKey(this.uid), JSON.stringify(this.pending))
    } catch {
      this.status('Retry sync')
    }
  }
  save(next: State) {
    this.record(next)
    if (this.conflict) return
    this.status('Saving…')
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.flush(), 650)
  }
  flush(): Promise<boolean> {
    clearTimeout(this.timer)
    if (this.busy) return this.busy
    if (!this.pending) return Promise.resolve(true)
    if (this.conflict || this.closed) return Promise.resolve(false)
    this.busy = this.drain().finally(() => {
      this.busy = undefined
    })
    return this.busy
  }
  async drain() {
    this.status('Saving…')
    try {
      for (let tries = 0; this.pending && !this.closed && tries < 6; tries++) {
        const edit = this.pending
        try {
          const saved = await api(
            'account',
            { practice: edit.next, revision: edit.revision },
            'POST',
            this.uid,
          )
          if (this.closed) return false
          this.base = edit.next
          this.revision = saved.revision
          if (this.pending === edit) {
            this.pending = undefined
            const cached = JSON.parse(localStorage.getItem(pendingKey(this.uid)) || 'null')
            if (cached?.stamp === edit.stamp) clearAccount(this.uid)
          } else this.record(this.pending.next)
        } catch (error) {
          if (!(error instanceof ApiError) || error.status !== 409) throw error
          const latest = await api('account', undefined, 'GET', this.uid)
          if (this.closed || !this.reconcile(latest)) return false
        }
      }
    } catch {
      this.status('Retry sync')
      return false
    }
    this.status(this.pending ? 'Retry sync' : 'Saved')
    return !this.pending
  }
  close() {
    this.closed = true
    clearTimeout(this.timer)
  }
}
