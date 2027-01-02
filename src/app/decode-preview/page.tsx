import type { Metadata } from 'next'
import { getUnit3ArchetypesPublic } from '@/lib/decoder/unit3-archetypes.server'
import { DecoderWorkbench } from '@/components/decoder/decoder-workbench'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Unit 3 Word-Problem Decoder (Phase 0 Preview) — Scorr',
  description:
    'Decode complex AP Physics 1 Unit 3 (Work, Energy & Power) word problems phrase-by-phrase, visualize system boundaries, and prove mastery on hand-checked twins.',
}

export default function DecodePreviewPage() {
  const archetypes = getUnit3ArchetypesPublic()
  return <DecoderWorkbench archetypes={archetypes} />
}
