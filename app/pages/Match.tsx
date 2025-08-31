'use client'
import { useEffect, useMemo, useState } from 'react'

type Pair = { id: number; left: string; right: string }
type RightItem = { id: number; text: string } // id == pair.id

export default function Match({ setLocked }: { setLocked: (val: boolean) => void }) {
  const [topic, setTopic] = useState('')
  const [pairs, setPairs] = useState<Pair[]>([])
  const [leftOrder, setLeftOrder] = useState<number[]>([])   // array of pair ids
  const [rightOrder, setRightOrder] = useState<number[]>([]) // array of pair ids
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null) // left pair.id
  const [matches, setMatches] = useState<Record<number, number | null>>({}) // leftId -> rightId
  const [checking, setChecking] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const [orderInstruction, setOrderInstruction] = useState('chronological') // free-form
  const [orderedResult, setOrderedResult] = useState<string[] | null>(null)

  // Lock sidebar while an activity exists
  useEffect(() => {
    const active = pairs.length > 0 && !checking && !revealed
    setLocked(active)
    return () => setLocked(false)
  }, [pairs.length, checking, revealed, setLocked])

  const rightItems: RightItem[] = useMemo(
    () => pairs.map(p => ({ id: p.id, text: p.right })),
    [pairs]
  )

  const shuffle = <T,>(arr: T[]) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  const generate = async () => {
  if (!topic.trim()) return
  setLoading(true)
  setRevealed(false)
  setChecking(false)
  setSelectedLeft(null)

  try {
    const res = await fetch('/api/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic })
    })
    const data = await res.json()
    console.log("API response:", data)

    if (Array.isArray(data?.pairs) && data.pairs.length) {
      // filter out junk pairs (where left or right is empty / too long)
      const cleaned = data.pairs.filter(
        (p: any) =>
          typeof p.left === 'string' &&
          typeof p.right === 'string' &&
          p.left.trim().length > 0 &&
          p.right.trim().length > 0 &&
          p.left.length < 120 &&  // avoid entire essay showing up
          p.right.length < 200
      )

      if (!cleaned.length) {
        alert("⚠️ Could not generate valid pairs. Try again.")
        return
      }

      const withIds: Pair[] = cleaned.map((p: any, idx: number) => ({
        id: idx + 1,
        left: p.left.trim(),
        right: p.right.trim(),
      }))

      setPairs(withIds)
      setLeftOrder(shuffle(withIds.map(p => p.id)))
      setRightOrder(shuffle(withIds.map(p => p.id)))

      // reset matches
      const empty: Record<number, number | null> = {}
      withIds.forEach(p => (empty[p.id] = null))
      setMatches(empty)
    } else {
      alert("⚠️ AI did not return valid pairs. Please retry.")
    }
  } finally {
    setLoading(false)
  }
}


  const handlePickLeft = (leftId: number) => {
    setSelectedLeft(prev => (prev === leftId ? null : leftId))
  }

  const handlePickRight = (rightId: number) => {
    if (selectedLeft == null) return
    setMatches(prev => ({ ...prev, [selectedLeft]: rightId }))
    setSelectedLeft(null)
  }

  const isFullyMatched = useMemo(
    () => pairs.length > 0 && Object.values(matches).every(v => v != null),
    [pairs.length, matches]
  )

  const correctMap = useMemo(() => {
    const map: Record<number, number> = {}
    pairs.forEach(p => { map[p.id] = p.id })
    return map
  }, [pairs])

  const score = useMemo(() => {
    if (!checking) return 0
    return Object.entries(matches).reduce((acc, [leftIdStr, rightId]) => {
      const leftId = Number(leftIdStr)
      if (rightId && correctMap[leftId] === rightId) return acc + 1
      return acc
    }, 0)
  }, [checking, matches, correctMap])

  const onCheck = () => {
    setChecking(true)
  }

  const onReveal = () => {
    setRevealed(true)
  }

  const onReset = () => {
    setPairs([])
    setLeftOrder([])
    setRightOrder([])
    setMatches({})
    setTopic('')
    setChecking(false)
    setRevealed(false)
    setSelectedLeft(null)
    setOrderedResult(null)
  }

  const askOrder = async () => {
    if (!pairs.length) return
    setOrdering(true)
    setOrderedResult(null)
    try {
      // Expected API: POST /api/match/order
      // body: { pairs: Array<{left,right}>, instruction: string }
      // response: { ordered: string[] } // human-readable list
      const res = await fetch('/api/match/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: orderInstruction,
          // Send user’s matched mapping so model can consider correctness/order
          pairs: pairs.map(p => ({
            left: p.left,
            right: matches[p.id]
              ? rightItems.find(r => r.id === matches[p.id!])?.text ?? p.right
              : p.right
          }))
        })
      })
      const data = await res.json()
      if (Array.isArray(data?.ordered)) {
        setOrderedResult(data.ordered.map(String))
      }
    } finally {
      setOrdering(false)
    }
  }

  // Helpers for rendering
  const leftById = (id: number) => pairs.find(p => p.id === id)!.left
  const rightById = (id: number) => rightItems.find(r => r.id === id)!.text

  const rightLabel = (idx: number) => String.fromCharCode(65 + idx) // A, B, C...
  

  return (
    <div className="w-full h-[85vh] flex flex-col text-white">
      {/* Heading / top controls (blended into page, not a box) */}
      <div className="px-2 sm:px-6 pt-4">
        <h2 className="text-3xl font-bold tracking-tight">🔗 Match the Following</h2>
        <p className="text-gray-400 mt-1">Click a term on the left, then click its match on the right.</p>
      </div>

      {/* Generation panel */}
      {pairs.length === 0 ? (
        <div className="flex-1 grid place-items-center px-4">
          <div className="w-full max-w-3xl">
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter a topic or paste notes (e.g., 'OS concepts: Process — PCB, Thread — lightweight process, ...')"
              className="w-full h-40 p-4 bg-[#202225]/70 border border-white/10 rounded-xl placeholder-gray-400 text-white focus:ring-2 focus:ring-cyan-500"
            />
            <button
              onClick={generate}
              disabled={loading || !topic.trim()}
              className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50"
            >
              {loading ? 'Generating…' : 'Generate Pairs'}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Board */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 px-2 sm:px-6 py-4">
            {/* Left column */}
            <div className="relative bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-slate-900/60 via-cyan-900/20 to-indigo-900/10" />
              <h3 className="text-sm uppercase tracking-widest text-gray-400 mb-2">Left</h3>
              <ul className="space-y-3">
                {leftOrder.map((leftId) => {
                  const matchedRightId = matches[leftId]
                  const isSelected = selectedLeft === leftId
                  const isCorrect = checking && matchedRightId != null && matchedRightId === correctMap[leftId]
                  const isWrong   = checking && matchedRightId != null && matchedRightId !== correctMap[leftId]
                  return (
                    <li key={leftId}>
                      <button
                        onClick={() => handlePickLeft(leftId)}
                        className={[
                          'w-full text-left px-4 py-3 rounded-xl transition-all',
                          'bg-white/10 hover:bg-white/20',
                          isSelected ? 'ring-2 ring-cyan-400' : '',
                          isCorrect ? 'bg-green-600/40 ring-1 ring-green-500' : '',
                          isWrong ? 'bg-red-600/40 ring-1 ring-red-500' : '',
                        ].join(' ')}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium">{leftById(leftId)}</span>
                          <span className="text-xs text-gray-400">
                            {matchedRightId != null ? 'matched' : (isSelected ? 'selected' : 'pick')}
                          </span>
                        </div>
                      </button>

                      {/* If revealed & wrong → show correct mapping under item */}
                      {revealed && matches[leftId] !== correctMap[leftId] && (
                        <div className="mt-1 text-xs text-green-300/90 px-1">
                          Correct → {rightById(correctMap[leftId])}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Right column */}
            <div className="relative bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-indigo-900/20 via-cyan-900/20 to-slate-900/60" />
              <h3 className="text-sm uppercase tracking-widest text-gray-400 mb-2">Right</h3>
              <ul className="space-y-3">
                {rightOrder.map((rightId, idx) => {
                  // Find if any left currently matched to this right
                  const claimedByLeft = Object.entries(matches).find(([_, r]) => r === rightId)?.[0]
                  const isClaimed = !!claimedByLeft
                  // When checking, color by correctness from the left that chose it (if any)
                  const leftNum = claimedByLeft ? Number(claimedByLeft) : null
                  const isCorrect = checking && leftNum != null && correctMap[leftNum] === rightId
                  const isWrong   = checking && leftNum != null && correctMap[leftNum] !== rightId

                  return (
                    <li key={rightId}>
                      <button
                        onClick={() => handlePickRight(rightId)}
                        className={[
                          'w-full text-left px-4 py-3 rounded-xl transition-all',
                          'bg-white/10 hover:bg-white/20',
                          isCorrect ? 'bg-green-600/40 ring-1 ring-green-500' : '',
                          isWrong ? 'bg-red-600/40 ring-1 ring-red-500' : '',
                          isClaimed ? 'opacity-90' : ''
                        ].join(' ')}
                      >
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/10 text-xs text-gray-300">
                            {rightLabel(idx)}
                          </span>
                          <span className="font-medium">{rightById(rightId)}</span>
                        </div>
                        {isClaimed && (
                          <div className="mt-1 text-xs text-gray-400">
                            matched with: {leftNum ? leftById(leftNum) : ''}
                          </div>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          {/* Footer actions */}
          <div className="px-2 sm:px-6 pb-6 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            {/* Status */}
            <div className="text-sm text-gray-300">
              {Object.values(matches).filter(v => v != null).length} / {pairs.length} matched
              {checking && (
                <span className="ml-3">
                  • Score: <span className="text-cyan-300 font-semibold">{score}</span> / {pairs.length}
                </span>
              )}
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3">
              {!checking && (
                <button
                  onClick={onCheck}
                  disabled={!isFullyMatched}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-50"
                >
                  Check Answers
                </button>
              )}
              {checking && !revealed && (
                <button
                  onClick={onReveal}
                  className="px-5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10"
                >
                  Reveal Correct
                </button>
              )}
              <button
                onClick={() => {
                  // clear user matches only
                  const cleared: Record<number, number | null> = {}
                  pairs.forEach(p => (cleared[p.id] = null))
                  setMatches(cleared)
                  setChecking(false)
                  setRevealed(false)
                }}
                className="px-5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10"
              >
                Clear Matches
              </button>
              <button
                onClick={onReset}
                className="px-5 py-2 rounded-lg bg-red-600/80 hover:bg-red-600"
              >
                New Topic
              </button>
            </div>
          </div>

          {/* AI ordering */}
          <div className="px-2 sm:px-6 pb-8">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                <div className="text-sm text-gray-300">
                  Ask AI to arrange your set (e.g., <span className="italic">chronological</span>, <span className="italic">smallest to largest</span>, <span className="italic">pre-requisite order</span>).
                </div>
                <div className="flex gap-2">
                  <input
                    value={orderInstruction}
                    onChange={(e) => setOrderInstruction(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#202225] border border-white/10 text-white w-64"
                    placeholder="ordering instruction"
                  />
                  <button
                    onClick={askOrder}
                    disabled={ordering}
                    className="px-5 py-2 rounded-lg bg-gradient-to-r from-fuchsia-500 to-pink-600 disabled:opacity-50"
                  >
                    {ordering ? 'Asking…' : 'Organize in Order'}
                  </button>
                </div>
              </div>

              {orderedResult && (
                <ol className="mt-4 list-decimal list-inside space-y-1 text-gray-200">
                  {orderedResult.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
