import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import { API } from '../context/AuthContext'

// Animated SVG circle score
function ScoreRing({ score }) {
  const radius = 56
  const circ = 2 * Math.PI * radius
  const [animated, setAnimated] = useState(0)

  useEffect(() => {
    let start = null
    const duration = 1400
    const step = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      setAnimated(Math.round(progress * score))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [score])

  const color = animated >= 70 ? '#22c55e' : animated >= 40 ? '#f59e0b' : '#ef4444'
  const offset = circ - (animated / 100) * circ

  return (
    <div style={{ textAlign: 'center', padding: '24px 0' }}>
      {/* Relative wrapper so text can be absolutely centered over SVG */}
      <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto' }}>
        <svg width="140" height="140" style={{ transform: 'rotate(-90deg)', display: 'block' }}>
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#1a1a1a" strokeWidth="10"/>
          <circle
            cx="70" cy="70" r={radius} fill="none"
            stroke={color} strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.05s ease' }}
          />
        </svg>
        {/* Text centered perfectly inside the ring */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ fontSize: 30, fontWeight: 900, color, lineHeight: 1 }}>{animated}%</div>
          <div style={{ fontSize: 11, color: '#666', marginTop: 4, letterSpacing: '0.3px' }}>Match Score</div>
        </div>
      </div>
      <div style={{ marginTop: 14, fontWeight: 600, fontSize: 15, color }}>
        {score >= 70 ? '🎉 Strong Match!' : score >= 40 ? '⚠️ Medium Match' : '🔴 Low Match'}
      </div>
    </div>
  )
}

const LEVEL_CONFIG = {
  strong:     { label: 'Strong',       bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.3)',  color: '#22c55e', icon: '✅' },
  needs_work: { label: 'Needs Work',   bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', color: '#f59e0b', icon: '⚠️' },
  missing:    { label: 'Missing',      bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.3)',  color: '#ef4444', icon: '❌' },
}

function SkillCard({ skill }) {
  const cfg = LEVEL_CONFIG[skill.level] || LEVEL_CONFIG.needs_work
  return (
    <div style={{
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      borderRadius: 10, padding: '12px 16px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between'
    }}>
      <div>
        <span style={{ fontWeight: 600 }}>{cfg.icon} {skill.name}</span>
        {skill.note && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#888' }}>{skill.note}</p>}
      </div>
      <span style={{
        fontSize: 11, fontWeight: 700, color: cfg.color,
        padding: '3px 10px', borderRadius: 20, background: cfg.bg, border: `1px solid ${cfg.border}`,
        whiteSpace: 'nowrap', marginLeft: 12
      }}>
        {cfg.label}
      </span>
    </div>
  )
}

function RoadmapTimeline({ steps }) {
  return (
    <div style={{ position: 'relative', paddingLeft: 36 }}>
      {/* Vertical line */}
      <div style={{
        position: 'absolute', left: 16, top: 12, bottom: 12,
        width: 2, background: 'linear-gradient(to bottom, #7c3aed, transparent)'
      }} />
      {steps.map((step, i) => (
        <div key={i} className="animate-fade-in-up" style={{
          position: 'relative', marginBottom: 28,
          animationDelay: `${i * 0.1}s`, opacity: 0, animationFillMode: 'forwards'
        }}>
          {/* Dot */}
          <div style={{
            position: 'absolute', left: -28, top: 4,
            width: 12, height: 12, borderRadius: '50%',
            background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
            boxShadow: '0 0 10px rgba(124,58,237,0.5)'
          }} />
          <div className="glass" style={{ padding: '16px 20px' }}>
            <div style={{
              fontSize: 11, fontWeight: 700, color: '#7c3aed',
              letterSpacing: '0.5px', marginBottom: 4
            }}>
              {step.week?.toUpperCase()}
            </div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>{step.title}</div>
            <p style={{ margin: '0 0 12px', color: '#aaa', fontSize: 14, lineHeight: 1.6 }}>
              {step.description}
            </p>
            {step.resources?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {step.resources.map((r, j) => (
                  <span key={j} style={{
                    fontSize: 11, padding: '3px 10px', borderRadius: 20,
                    background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)',
                    color: '#a855f7'
                  }}>🔗 {r}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function ResultPage() {
  const { id } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/analysis/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setData(r.data))
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false))
  }, [id, token])

  if (loading) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 48, height: 48, border: '3px solid rgba(124,58,237,0.3)',
          borderTopColor: '#7c3aed', borderRadius: '50%',
          animation: 'spin-slow 0.8s linear infinite', margin: '0 auto 16px'
        }} />
        <div style={{ color: '#666' }}>Loading analysis...</div>
      </div>
    </div>
  )

  if (!data) return null

  const strong = data.skills?.filter(s => s.level === 'strong') || []
  const needsWork = data.skills?.filter(s => s.level === 'needs_work') || []
  const missing = data.skills?.filter(s => s.level === 'missing') || []

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <button onClick={() => navigate('/dashboard')} className="btn-ghost" style={{ fontSize: 13, marginBottom: 12 }}>
            ← Back to Dashboard
          </button>
          <h1 style={{ margin: '0 0 6px', fontSize: 28, fontWeight: 800 }}>
            Analysis: <span className="gradient-text">{data.target_job}</span>
          </h1>
          <p style={{ margin: 0, color: '#555', fontSize: 14 }}>
            {new Date(data.created_at).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/analyze')} style={{ fontSize: 14 }}>
          ⚡ New Analysis
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left: Score + summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass" style={{ padding: '4px 16px' }}>
            <ScoreRing score={data.match_score || 0} />
          </div>
          <div className="glass" style={{ padding: '16px 20px' }}>
            <div style={{ fontWeight: 700, marginBottom: 12 }}>Quick Summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Strong Skills', count: strong.length, color: '#22c55e' },
                { label: 'Needs Work', count: needsWork.length, color: '#f59e0b' },
                { label: 'Missing', count: missing.length, color: '#ef4444' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: '#888' }}>{item.label}</span>
                  <span style={{ fontWeight: 800, color: item.color }}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Skills + Roadmap */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {/* Skills */}
          {data.skills && (
            <div>
              <h2 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 700 }}>🧠 Skill Gap Report</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.skills.map((skill, i) => <SkillCard key={i} skill={skill} />)}
              </div>
            </div>
          )}

          {/* Roadmap */}
          {data.roadmap?.steps && (
            <div>
              <h2 style={{ margin: '0 0 20px', fontSize: 20, fontWeight: 700 }}>🗺️ Learning Roadmap</h2>
              <RoadmapTimeline steps={data.roadmap.steps} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
