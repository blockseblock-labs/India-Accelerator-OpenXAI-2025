'use client'

import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { Send, RotateCcw, Play, Pause, Brain, Loader2 } from 'lucide-react'

// Dynamically import the 3D components to avoid SSR issues
const Globe = dynamic(() => import('../components/Globe'), { ssr: false })
const MetricsPanel = dynamic(() => import('../components/MetricsPanel'), { ssr: false })

interface EarthMetrics {
  co2Level: number
  toxicityLevel: number
  temperature: number
  humanPopulation: number
  animalPopulation: number
  plantPopulation: number
  oceanAcidity: number
  iceCapMelting: number
}

interface AICommand {
  command: string
  analysis: string
  timestamp: Date
  responseTime: number
  model: string
}

const exampleCommands = [
  "Add 1 million V8 trucks to the world",
  "Build 1000 coal power plants",
  "Cut down the Amazon rainforest",
  "Smash a meteor into Earth",
  "Start a nuclear war"
]

const availableModels = [
  { id: 'llama3.2:1b', name: 'Llama 3.2 (1B)', description: 'Fast, minimal reasoning (default)', disabled: false },
]

export default function Home() {
  const [metrics, setMetrics] = useState<EarthMetrics>({
    co2Level: 415,
    toxicityLevel: 5,
    temperature: 30,
    humanPopulation: 9000000000,
    animalPopulation: 100000000000,
    plantPopulation: 1000000000000,
    oceanAcidity: 8.1,
    iceCapMelting: 10,
  })

  const [isSimulationRunning, setIsSimulationRunning] = useState(false)
  const [pollutionLevel, setPollutionLevel] = useState(0)
  const [userInput, setUserInput] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [commandHistory, setCommandHistory] = useState<AICommand[]>([])
  const [currentAnalysis, setCurrentAnalysis] = useState<string>('')
  const [aiThinkingLog, setAiThinkingLog] = useState<string[]>([])
  const [specialEvent, setSpecialEvent] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState('llama3.2:1b')
  const inputRef = useRef<HTMLInputElement>(null)

  const thinkingSteps = [
    "Analyzing environmental impact...",
    "Calculating CO2 emissions...",
    "Estimating population effects...",
    "Computing temperature changes...",
    "Assessing ocean acidification...",
    "Evaluating biodiversity loss...",
    "Projecting climate consequences...",
    "Finalizing impact assessment..."
  ]

  const processUserCommand = async (command: string) => {
    setIsProcessing(true)
    setAiThinkingLog([])
    setCurrentAnalysis('')
    const startTime = Date.now()

    for (let i = 0; i < thinkingSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 200))
      setAiThinkingLog(prev => [...prev, thinkingSteps[i]])
    }

    try {
      const response = await fetch('/api/process-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command, currentMetrics: metrics, pollutionLevel, model: 'llama3.2:1b' }),
      })

      if (!response.ok) throw new Error('Failed to process command')
      const data = await response.json()
      const endTime = Date.now()
      const responseTime = (endTime - startTime) / 1000

      setMetrics(data.metrics)
      setPollutionLevel(data.pollutionLevel)
      setCurrentAnalysis(data.analysis)
      setSpecialEvent(data.specialEvent)

      const newCommand: AICommand = {
        command,
        analysis: data.analysis,
        timestamp: new Date(),
        responseTime,
        model: 'llama3.2:1b'
      }
      setCommandHistory(prev => [newCommand, ...prev.slice(0, 9)])

    } catch (error) {
      console.error('Error processing command:', error)
      setCurrentAnalysis('Error: Failed to process command. Please try again.')
    } finally {
      setIsProcessing(false)
      setAiThinkingLog([])
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isProcessing && userInput.trim()) processUserCommand(userInput.trim())
  }

  const handleExampleClick = (example: string) => {
    if (isProcessing) return
    setUserInput(example)
    setTimeout(() => processUserCommand(example), 100)
  }

  const resetEarth = () => {
    setMetrics({
      co2Level: 415,
      toxicityLevel: 5,
      temperature: 30,
      humanPopulation: 9000000000,
      animalPopulation: 100000000000,
      plantPopulation: 1000000000000,
      oceanAcidity: 8.1,
      iceCapMelting: 10,
    })
    setPollutionLevel(0)
    setIsSimulationRunning(false)
    setCommandHistory([])
    setCurrentAnalysis('')
    setSpecialEvent(null)
    setAiThinkingLog([])
    setIsProcessing(false)
  }

  useEffect(() => {
    if (!isSimulationRunning || isProcessing) return

    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        co2Level: Math.min(prev.co2Level + 0.1, 2000),
        toxicityLevel: Math.min(prev.toxicityLevel + 0.05, 100),
        temperature: Math.min(prev.temperature + 0.01, 50),
        humanPopulation: Math.max(prev.humanPopulation - 100, 0),
        animalPopulation: Math.max(prev.animalPopulation - 500, 0),
        plantPopulation: Math.max(prev.plantPopulation - 5000, 0),
        oceanAcidity: Math.max(prev.oceanAcidity - 0.001, 6.0),
        iceCapMelting: Math.min(prev.iceCapMelting + 0.05, 100),
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [isSimulationRunning, isProcessing])

  useEffect(() => { if (inputRef.current) inputRef.current.focus() }, [])

  return (
    <div className="relative min-h-screen bg-gray-50 overflow-hidden globe-container">

      {/* 3D Globe */}
      <Globe pollutionLevel={pollutionLevel} metrics={metrics} specialEvent={specialEvent} />

      {/* Animated Pollution Overlay */}
      <div className="absolute inset-0 bg-red-500 opacity-20 animate-pulse blur-md"
        style={{ opacity: Math.min(pollutionLevel / 100 * 0.3, 0.3) }}></div>

      {/* Control Panel */}
      <div className="absolute top-4 left-4 z-20 bg-white/70 backdrop-blur-sm border border-gray-200 p-6 rounded-2xl shadow-md max-w-sm">

        <h2 className="text-3xl font-extrabold text-gray-800 mb-4">AI Climate Simulator</h2>

        {/* Simulation Controls */}
        <div className="flex flex-col gap-3 mb-4">
          <button onClick={() => setIsSimulationRunning(!isSimulationRunning)} disabled={isProcessing}
            className="flex items-center gap-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition duration-200">
            {isSimulationRunning ? <Pause size={16} /> : <Play size={16} />}
            {isSimulationRunning ? 'Pause' : 'Start'} Auto-Simulation
          </button>

          <button onClick={resetEarth} 
            className="flex items-center gap-3 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-xl text-white font-semibold transition duration-200">
            <RotateCcw size={16} /> Reset Earth
          </button>
        </div>

        {/* Command Input */}
        <form onSubmit={handleSubmit} className="mb-4">
          <div className="flex gap-2">
            <input ref={inputRef} type="text" value={userInput} onChange={e => setUserInput(e.target.value)}
              placeholder="Type your environmental command..." disabled={isProcessing}
              className="flex-1 px-3 py-2 bg-gray-100 border border-gray-300 rounded-l-lg text-gray-800 placeholder-gray-400 disabled:bg-gray-200" />
            <button type="submit" disabled={isProcessing || !userInput.trim()}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-r-lg text-white text-sm font-medium transition-colors duration-200 flex items-center gap-1">
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              Send
            </button>
          </div>
        </form>

        {/* Example Commands */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2 text-gray-700">Example Commands</h3>
          <div className="space-y-2">
            {exampleCommands.map((example, index) => (
              <button key={index} onClick={() => handleExampleClick(example)} disabled={isProcessing}
                className="block w-full text-left px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-800 text-sm transition duration-200">
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* AI Thinking Log */}
        {aiThinkingLog.length > 0 && (
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2 text-gray-700 flex items-center gap-2">AI Analysis</h3>
            <div className="space-y-1">
              {aiThinkingLog.map((step, i) => (
                <div key={i} className="text-sm text-gray-600 flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  {step}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Analysis */}
        {currentAnalysis && (
          <div className="mb-4">
            <div className="max-h-32 overflow-y-auto bg-gray-100 p-3 rounded-lg">
              <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">{currentAnalysis}</div>
            </div>
          </div>
        )}
      </div>

      {/* Metrics Panel */}
      <div className="absolute top-4 right-4 z-20">
        <MetricsPanel metrics={metrics} pollutionLevel={pollutionLevel} />
      </div>

      {/* Command History Panel */}
      <div className="absolute bottom-4 right-4 z-20 bg-white/70 backdrop-blur-sm border border-gray-200 p-4 rounded-2xl shadow-md max-w-md">
        <h3 className="text-lg font-semibold mb-2 text-gray-700">Recent AI Requests</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {commandHistory.map((cmd, idx) => (
            <div key={idx} className="text-sm border-l-2 border-blue-500 pl-2">
              <div className="text-gray-600 mb-1">
                <span className="font-semibold">{cmd.model}</span> • {cmd.responseTime.toFixed(1)}s
              </div>
              <div className="text-gray-800 mb-1">{cmd.command}</div>
              <div className="text-gray-500 text-xs">{cmd.timestamp.toLocaleTimeString()}</div>
            </div>
          ))}
          {commandHistory.length === 0 && <div className="text-gray-500 text-xs">No commands yet</div>}
        </div>
      </div>

    </div>
  )
}