// Fails when an option of NitroToastConfig is missing from the Options page, or when the
// page has one that no longer exists.
import { readFileSync } from 'node:fs'
import { options } from '../src/options.ts'

const spec = readFileSync(
  new URL('../../src/specs/NitroToast.nitro.ts', import.meta.url),
  'utf8'
)
const body = spec.match(/export type NitroToastConfig = \{\n([\s\S]*?)\n\}/)?.[1]
const inCode = [...(body ?? '').matchAll(/^ {2}(\w+)\??:/gm)].map((m) => m[1]!)
if (inCode.length === 0) throw new Error('Could not read NitroToastConfig')

const inDocs = Object.values(options)
  .flat()
  .map((option) => option.name)
const missing = inCode.filter((name) => !inDocs.includes(name))
const extra = inDocs.filter((name) => !inCode.includes(name))

if (missing.length > 0) console.error(`Missing from website/src/options.ts: ${missing.join(', ')}`)
if (extra.length > 0) console.error(`Not in NitroToastConfig: ${extra.join(', ')}`)
if (missing.length + extra.length > 0) process.exit(1)
console.log(`All ${inCode.length} options are documented.`)
