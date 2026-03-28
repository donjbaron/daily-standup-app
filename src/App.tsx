import { useState, KeyboardEvent, useRef, useCallback } from 'react'
import './index.css'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  alpha: number
  color: string
  radius: number
}

function useFireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number | null>(null)
  const particlesRef = useRef<Particle[]>([])

  const launch = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const colors = ['#f43f5e', '#f97316', '#facc15', '#4ade80', '#60a5fa', '#a78bfa', '#fb7185']

    for (let b = 0; b < 6; b++) {
      const ox = Math.random() * canvas.width
      const oy = Math.random() * canvas.height * 0.6
      for (let i = 0; i < 80; i++) {
        const angle = (Math.PI * 2 * i) / 80
        const speed = 2 + Math.random() * 4
        particlesRef.current.push({
          x: ox, y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          radius: 2 + Math.random() * 2,
        })
      }
    }

    if (animRef.current) cancelAnimationFrame(animRef.current)

    function tick() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
      particlesRef.current = particlesRef.current.filter(p => p.alpha > 0.02)

      for (const p of particlesRef.current) {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.08
        p.alpha -= 0.018
        ctx!.globalAlpha = p.alpha
        ctx!.fillStyle = p.color
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx!.fill()
      }

      ctx!.globalAlpha = 1
      if (particlesRef.current.length > 0) {
        animRef.current = requestAnimationFrame(tick)
      }
    }

    animRef.current = requestAnimationFrame(tick)
  }, [])

  return { canvasRef, launch }
}

export default function App() {
  const [tasks, setTasks] = useState<string[]>([])
  const [input, setInput] = useState('')
  const { canvasRef, launch } = useFireworks()

  function addTask() {
    const trimmed = input.trim()
    if (!trimmed) return
    setTasks(prev => [...prev, trimmed])
    setInput('')
    launch()
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') addTask()
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center pt-24 px-4">
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" />

      <h1 className="text-2xl font-medium text-gray-900 mb-10 tracking-tight">
        Welcome Don
      </h1>

      <div className="w-full max-w-md">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Add a task..."
          className="w-full border-b border-gray-200 py-2 text-gray-700 placeholder-gray-300 outline-none focus:border-gray-500 transition-colors text-sm"
        />

        {tasks.length > 0 && (
          <ul className="mt-8 space-y-3">
            {tasks.map((task, i) => (
              <li key={i} className="text-sm text-gray-600">{task}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
