import path from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { createTools } from './tools.js'
import { openAp } from './storage.js'

export const name = 'dsh-ap-three-way'
export const inject = ['tools', 'storageDomain']
export { parseFixedMoneyV2, verifyThreeWayMatchFen } from '../v2-money-contract.js'
export type { FixedMoneyV2 } from '../v2-money-contract.js'

export async function apply(ctx: Context): Promise<void> {
  const baseDir =
    process.env.DSH_AP_HOME ??
    path.join(process.env.DSH_HOME ?? process.cwd(), 'storages', 'dsh-ap-three-way')
  const fiber = (ctx as { fiber?: { uid?: number | null; signal?: AbortSignal } }).fiber
  const { invoices, po, grn, matches } = await openAp(ctx)
  if (fiber?.signal?.aborted || fiber?.uid === null) return
  const registerTools = () => {
    const disposers = createTools({ invoices, po, grn, matches, baseDir }).map((t) => ctx.tools.register(t))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        if (typeof disposers[i] === 'function') disposers[i]()
      }
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerTools, 'dsh-ap-three-way: tools')
  else registerTools()
}
