// Autotest: node scripts/certificates.check.ts
import assert from 'node:assert/strict'
import { certificateFileUrl, sortCertificates } from '../src/certificates.ts'

const t = (title: string, date?: string, inProgress?: boolean) => ({ title, issuer: 'x', date, inProgress })
const sorted = sortCertificates([t('sin fecha'), t('viejo', '2024'), t('nuevo', '2026-03'), t('en curso', '2020', true), t('medio', '2025')])
assert.deepEqual(sorted.map(c => c.title), ['en curso', 'nuevo', 'medio', 'viejo', 'sin fecha'])
assert.equal(certificateFileUrl('rust.pdf'), '/certificates/rust.pdf')
console.log('certificates ok')
