import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import { API } from '../context/AuthContext'

function ScoreBadge({ score }) {
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444'
  return (
    <div style={{
      width: 52, height: 52, borderRadius: '50%',
      border: `3px solid ${color}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 800, fontSize: 16, color, flexShrink: 0
    }}>
      {score}%
    </div>
  )
}

export default function Dashboard() {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/analysis/history`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setAnalyses(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      {/* Hero */}
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 32, fontWeight: 800 }}>
          Welcome back, <span className="gradient-text">{user?.email?.split('@')[0]}</span> 👋
        </h1>
        <p style={{ margin: 0, color: '#666', fontSize: 16 }}>
          Track your career progress and close the skill gap.
        </p>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 40 }}>
        {[
          { label: 'Total Analyses', value: analyses.length, icon: '📊' },
          { label: 'Avg Match Score', icon: '🎯',
            value: analyses.length
              ? Math.round(analyses.reduce((s, a) => s + (a.match_score || 0), 0) / analyses.length) + '%'
              : '—'
          },
          { label: 'Skills Tracked', icon: '🧠',
            value: analyses.reduce((s, a) => s + (a.skills?.length || 0), 0)
          },
        ].map(stat => (
          <div key={stat.label} className="glass" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{stat.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#fff' }}>{stat.value}</div>
            <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* New analysis CTA */}
      <div
        className="glass"
        onClick={() => navigate('/analyze')}
        style={{
          padding: '24px 28px', marginBottom: 32, cursor: 'pointer',
          border: '1px dashed #3a2060',
          background: 'rgba(124,58,237,0.06)',
          display: 'flex', alignItems: 'center', gap: 16, transition: 'all 0.2s'
        }}
        onMouseOver={e => e.currentTarget.style.borderColor = '#7c3aed'}
        onMouseOut={e => e.currentTarget.style.borderColor = '#3a2060'}
      >
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22
        }}>+</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>Start New Analysis</div>
          <div style={{ color: '#666', fontSize: 14, marginTop: 2 }}>
            Upload your resume and target a dream job
          </div>
        </div>
        <div style={{ marginLeft: 'auto', color: '#7c3aed', fontSize: 20 }}>→</div>
      </div>

      {/* History list */}
      <h2 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 700 }}>
        Analysis History
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#555' }}>Loading...</div>
      ) : analyses.length === 0 ? (
        <div className="glass" style={{ padding: 40, textAlign: 'center', color: '#555' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
          <div style={{ fontSize: 16 }}>No analyses yet. Start your first one above!</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {analyses.map(a => (
            <div
              key={a.id}
              className="glass"
              onClick={() => navigate(`/result/${a.id}`)}
              style={{
                padding: '18px 24px', cursor: 'pointer', transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 16
              }}
              onMouseOver={e => e.currentTarget.style.borderColor = '#7c3aed'}
              onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
            >
              <ScoreBadge score={a.match_score || 0} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{a.target_job}</div>
                <div style={{ color: '#555', fontSize: 13, marginTop: 3 }}>
                  {new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  {' · '}{a.skills?.length || 0} skills analyzed
                </div>
              </div>
              <div style={{
                fontSize: 12, padding: '4px 10px', borderRadius: 20,
                background: (a.match_score||0) >= 70 ? 'rgba(34,197,94,0.12)' : (a.match_score||0) >= 40 ? 'rgba(245,158,11,0.12)' : 'rgba(239,68,68,0.12)',
                color: (a.match_score||0) >= 70 ? '#22c55e' : (a.match_score||0) >= 40 ? '#f59e0b' : '#ef4444'
              }}>
                {(a.match_score||0) >= 70 ? 'Strong Match' : (a.match_score||0) >= 40 ? 'Medium Match' : 'Low Match'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
