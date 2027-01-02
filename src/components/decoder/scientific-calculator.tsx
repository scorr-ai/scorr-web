'use client'

import { useEffect, useState } from 'react'
import { Calculator, Delete, X } from 'lucide-react'

interface ScientificCalculatorProps {
  open: boolean
  onClose: () => void
}

/**
 * Safe recursive-descent math expression evaluator (no eval / no Function).
 * Supports +, -, *, /, ^, parentheses, sin/cos/tan/asin/acos/atan, sqrt, abs, ln, log, pi, ans.
 */
function evaluateExpression(raw: string, degMode: boolean, ans: number): number {
  const s = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/\s+/g, '')
    .toLowerCase()

  if (!s) return 0

  let pos = 0

  function peek(): string {
    return s[pos] ?? ''
  }

  function consume(ch: string): boolean {
    if (s[pos] === ch) {
      pos++
      return true
    }
    return false
  }

  function parseExpr(): number {
    let val = parseTerm()
    while (peek() === '+' || peek() === '-') {
      const op = s[pos++]
      const rhs = parseTerm()
      val = op === '+' ? val + rhs : val - rhs
    }
    return val
  }

  function parseTerm(): number {
    let val = parsePower()
    while (peek() === '*' || peek() === '/') {
      const op = s[pos++]
      const rhs = parsePower()
      if (op === '/' && rhs === 0) throw new Error('Division by zero')
      val = op === '*' ? val * rhs : val / rhs
    }
    return val
  }

  function parsePower(): number {
    let base = parseUnary()
    if (consume('^')) {
      const exp = parsePower()
      base = Math.pow(base, exp)
    }
    return base
  }

  function parseUnary(): number {
    if (consume('+')) return parseUnary()
    if (consume('-')) return -parseUnary()
    return parsePrimary()
  }

  function parsePrimary(): number {
    if (consume('(')) {
      const val = parseExpr()
      if (!consume(')')) throw new Error('Unclosed parenthesis')
      return val
    }

    // Identifiers (functions or constants)
    if (/[a-z]/.test(peek())) {
      const start = pos
      while (/[a-z]/.test(peek())) pos++
      const name = s.slice(start, pos)
      if (name === 'pi') return Math.PI
      if (name === 'e') return Math.E
      if (name === 'ans') return ans
      if (name === 'g') return 9.8

      if (!consume('(')) throw new Error(`Expected '(' after ${name}`)
      const arg = parseExpr()
      if (!consume(')')) throw new Error(`Missing ')' for ${name}`)

      const toRad = (x: number) => (degMode ? (x * Math.PI) / 180 : x)
      const fromRad = (x: number) => (degMode ? (x * 180) / Math.PI : x)

      switch (name) {
        case 'sin':
          return Math.sin(toRad(arg))
        case 'cos':
          return Math.cos(toRad(arg))
        case 'tan':
          return Math.tan(toRad(arg))
        case 'asin':
          return fromRad(Math.asin(arg))
        case 'acos':
          return fromRad(Math.acos(arg))
        case 'atan':
          return fromRad(Math.atan(arg))
        case 'sqrt':
          if (arg < 0) throw new Error('Negative sqrt')
          return Math.sqrt(arg)
        case 'abs':
          return Math.abs(arg)
        case 'log':
          return Math.log10(arg)
        case 'ln':
          return Math.log(arg)
        default:
          throw new Error(`Unknown function ${name}`)
      }
    }

    // Numbers
    const start = pos
    let hasDot = false
    while (/[0-9.]/.test(peek())) {
      if (peek() === '.') {
        if (hasDot) break
        hasDot = true
      }
      pos++
    }
    if (pos === start) throw new Error('Invalid syntax')
    const num = Number(s.slice(start, pos))
    if (!Number.isFinite(num)) throw new Error('Invalid number')
    return num
  }

  const result = parseExpr()
  if (pos < s.length) throw new Error('Unexpected character')
  if (!Number.isFinite(result)) throw new Error('Result out of range')
  return result
}

function formatResult(n: number): string {
  if (Math.abs(n) < 1e-12) return '0'
  if (Math.abs(n) >= 1e9 || Math.abs(n) < 1e-5) {
    return n.toExponential(5)
  }
  return String(Number(n.toPrecision(8)))
}

export function ScientificCalculator({ open, onClose }: ScientificCalculatorProps) {
  const [expr, setExpr] = useState('')
  const [displayResult, setDisplayResult] = useState<string>('0')
  const [ans, setAns] = useState<number>(0)
  const [degMode, setDegMode] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<{ expr: string; result: string }[]>([])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  function append(token: string) {
    setError(null)
    setExpr((prev) => prev + token)
  }

  function handleBackspace() {
    setError(null)
    setExpr((prev) => prev.slice(0, -1))
  }

  function handleClear() {
    setExpr('')
    setDisplayResult('0')
    setError(null)
  }

  function handleEvaluate() {
    if (!expr.trim()) return
    try {
      const value = evaluateExpression(expr, degMode, ans)
      const formatted = formatResult(value)
      setAns(value)
      setDisplayResult(formatted)
      setError(null)
      setHistory((prev) => [{ expr, result: formatted }, ...prev].slice(0, 6))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Syntax error')
    }
  }

  const sciButtons: { label: string; insert: string }[] = [
    { label: 'sin', insert: 'sin(' },
    { label: 'cos', insert: 'cos(' },
    { label: 'tan', insert: 'tan(' },
    { label: '√', insert: 'sqrt(' },
    { label: 'x²', insert: '^2' },
    { label: 'xʸ', insert: '^' },
    { label: '(', insert: '(' },
    { label: ')', insert: ')' },
    { label: 'π', insert: 'π' },
    { label: 'g (9.8)', insert: '9.8' },
    { label: 'g (10)', insert: '10' },
    { label: 'Ans', insert: 'ans' },
  ]

  const padRows: { label: string; action: () => void; accent?: 'op' | 'eq' | 'clear' }[][] = [
    [
      { label: '7', action: () => append('7') },
      { label: '8', action: () => append('8') },
      { label: '9', action: () => append('9') },
      { label: '÷', action: () => append('/'), accent: 'op' },
    ],
    [
      { label: '4', action: () => append('4') },
      { label: '5', action: () => append('5') },
      { label: '6', action: () => append('6') },
      { label: '×', action: () => append('*'), accent: 'op' },
    ],
    [
      { label: '1', action: () => append('1') },
      { label: '2', action: () => append('2') },
      { label: '3', action: () => append('3') },
      { label: '−', action: () => append('-'), accent: 'op' },
    ],
    [
      { label: '0', action: () => append('0') },
      { label: '.', action: () => append('.') },
      { label: '=', action: handleEvaluate, accent: 'eq' },
      { label: '+', action: () => append('+'), accent: 'op' },
    ],
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end p-3 sm:items-center sm:p-6"
      style={{ background: 'rgba(11, 17, 32, 0.55)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="AP Physics Scientific Calculator"
    >
      <div
        className="flex w-full max-w-[380px] flex-col overflow-hidden rounded-[22px] border"
        style={{
          background: 'var(--card)',
          borderColor: 'var(--line)',
          boxShadow: 'var(--shadow)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4" style={{ color: 'var(--teal)' }} />
            <span className="text-sm font-extrabold" style={{ color: 'var(--ink)' }}>
              AP Physics Calculator
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDegMode((d) => !d)}
              className="scorr-mono min-h-[34px] rounded-lg border px-2.5 text-xs font-extrabold"
              style={{
                background: 'var(--mint)',
                borderColor: 'var(--teal)',
                color: 'var(--teal)',
              }}
              title="Toggle Degrees / Radians"
            >
              {degMode ? 'DEG' : 'RAD'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg border"
              style={{
                background: 'var(--card2)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
              aria-label="Close calculator"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Display */}
        <div className="space-y-2 p-4">
          <div
            className="rounded-2xl border p-3.5"
            style={{ background: 'var(--card2)', borderColor: 'var(--line)' }}
          >
            <input
              type="text"
              value={expr}
              onChange={(e) => {
                setError(null)
                setExpr(e.target.value)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleEvaluate()
                }
              }}
              placeholder="e.g. sqrt(2/3) or 0.5*4*3^2"
              aria-label="Calculator expression"
              className="scorr-mono w-full bg-transparent text-right text-sm font-semibold outline-none"
              style={{ color: 'var(--muted)' }}
            />
            <div
              className="scorr-mono mt-1 truncate text-right text-2xl font-black"
              style={{ color: error ? 'var(--coral)' : 'var(--ink)' }}
            >
              {error ?? displayResult}
            </div>
          </div>

          {/* Scientific function keys */}
          <div className="grid grid-cols-4 gap-1.5">
            {sciButtons.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => append(btn.insert)}
                className="scorr-mono min-h-[38px] rounded-xl border text-xs font-bold transition-colors"
                style={{
                  background: 'var(--card2)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Clear + Backspace */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleClear}
              className="min-h-[40px] rounded-xl border text-xs font-extrabold"
              style={{
                background: 'var(--coral-soft)',
                borderColor: 'color-mix(in srgb, var(--coral) 40%, var(--line))',
                color: 'var(--coral)',
              }}
            >
              AC (Clear)
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border text-xs font-extrabold"
              style={{
                background: 'var(--card2)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            >
              <Delete className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>

          {/* Number pad */}
          <div className="grid grid-cols-4 gap-1.5">
            {padRows.flat().map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={btn.action}
                className="scorr-mono min-h-[46px] rounded-xl border text-base font-extrabold transition-colors"
                style={
                  btn.accent === 'eq'
                    ? {
                        background: 'var(--teal)',
                        borderColor: 'var(--teal)',
                        color: '#ffffff',
                      }
                    : btn.accent === 'op'
                      ? {
                          background: 'var(--violet-soft)',
                          borderColor: 'color-mix(in srgb, var(--violet) 35%, var(--line))',
                          color: 'var(--violet)',
                        }
                      : {
                          background: 'var(--card)',
                          borderColor: 'var(--line)',
                          color: 'var(--ink)',
                        }
                }
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Recent tape */}
          {history.length > 0 && (
            <div className="border-t pt-2.5" style={{ borderColor: 'var(--line)' }}>
              <p className="mb-1 text-[0.7rem] font-extrabold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                Recent (tap to reuse)
              </p>
              <div className="max-h-[84px] space-y-1 overflow-y-auto">
                {history.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setExpr(item.result)}
                    className="scorr-mono flex w-full items-center justify-between rounded-lg px-2 py-1 text-xs"
                    style={{ background: 'var(--card2)', color: 'var(--ink)' }}
                  >
                    <span className="truncate pr-2" style={{ color: 'var(--muted)' }}>
                      {item.expr}
                    </span>
                    <span className="font-extrabold" style={{ color: 'var(--teal)' }}>
                      = {item.result}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
