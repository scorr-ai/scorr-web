export type DecoderDiagramId =
  | 'ramp-system-cut'
  | 'ramp-system-cut-model'
  | 'ramp-constant-speed'
  | 'ramp-constant-speed-model'
  | 'fx-graph-trapezoid'
  | 'fx-graph-trapezoid-model'
  | 'fx-graph-twin'
  | 'fx-graph-twin-model'
  | 'spring-ramp-two-trials'
  | 'spring-ramp-two-trials-model'
  | 'spring-rough-ramp'
  | 'spring-rough-ramp-model'
  | 'two-winches-incline'
  | 'two-winches-incline-model'
  | 'constant-power-car'
  | 'constant-power-car-model'
  | 'curved-track-block-spring'
  | 'curved-track-block-spring-model'
  | 'curved-track-stop-patch'
  | 'curved-track-stop-patch-model'

export interface PromptSegment {
  text: string
  /** Matches a DecoderClause.id when this phrase should highlight during decoding */
  clauseId?: string
}

export interface DecoderClause {
  id: string
  phrase: string
  tag: string
  translation: string
}

export interface GuidedStepPublic {
  id: string
  stepNumber: number
  title: string
  prompt: string
  options: string[]
}

export interface FrqPartPublic {
  id: string
  label: string
  points: number
  prompt: string
  placeholder: string
}

export interface DecoderProblemPublic {
  id: string
  role: 'main' | 'twin'
  kind: 'mcq' | 'frq'
  apTopic: string
  rigorLabel: string
  title: string
  diagramId: DecoderDiagramId
  diagramCaption: string
  promptSegments: PromptSegment[]
  /** MCQ choices (exact order A..D) — never includes correctIndex */
  options?: string[]
  /** FRQ sub-parts — never includes rubric or model answers */
  frqParts?: FrqPartPublic[]
  /** Decoder Stage 1: interactive phrase translations */
  clauses: DecoderClause[]
  /** Decoder Stage 2: visual system / area / energy model */
  visualModelDiagramId: DecoderDiagramId
  visualModelTitle: string
  visualModelTakeaway: string
  /** Decoder Stage 3: guided setup checkpoints (answers checked server-side) */
  guidedSteps: GuidedStepPublic[]
}

export interface ArchetypePairPublic {
  id: string
  number: number
  apTopic: string
  shortTitle: string
  trapTag: string
  twinTwistSummary: string
  main: DecoderProblemPublic
  twin: DecoderProblemPublic
}

export interface DistractorExplanation {
  index: number
  label: string
  isCorrect: boolean
  explanation: string
}

export interface McqCheckResponse {
  problemId: string
  correct: boolean
  revealed: boolean
  correctIndex: number
  coreTakeaway: string
  distractors: DistractorExplanation[]
}

export interface GuidedStepCheckResponse {
  problemId: string
  stepId: string
  correct: boolean
  revealed: boolean
  correctIndex: number
  explanation: string
}

export interface FrqRubricItemResult {
  part: string
  points: number
  criterion: string
  earned: boolean | null
  feedback: string
}

export interface FrqCheckResponse {
  problemId: string
  mode: 'ai-graded' | 'rubric-revealed' | 'self-check-fallback'
  totalScore: number | null
  maxScore: number
  points: FrqRubricItemResult[]
  overallFeedback: string
  modelSolutions: { part: string; solution: string }[]
}
