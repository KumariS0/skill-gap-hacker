import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import { API } from '../context/AuthContext'

export default function AnalysisPage() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [targetJob, setTargetJob] = useState('')
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef()

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) setFile(dropped)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file || !targetJob.trim()) return
    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.append('resume_file', file)
    formData.append('target_job', targetJob)

    try {
      const res = await axios.post(`${API}/analysis/upload`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      })
      navigate(`/result/${res.data.id}`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 800 }}>
          🔍 New <span className="gradient-text">Skill Analysis</span>
        </h1>
        <p style={{ margin: 0, color: '#666' }}>
          Upload your resume and tell us your dream job — we'll do the rest.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Drop Zone */}
        <div>
          <label style={{ display: 'block', marginBottom: 10, fontWeight: 600, fontSize: 15 }}>
            📄 Resume File
          </label>
          <div
            className="glass"
            onClick={() => fileInputRef.current.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            style={{
              padding: '40px 24px', textAlign: 'center', cursor: 'pointer',
              border: dragging ? '2px solid #7c3aed' : '2px dashed #2a2a2a',
              background: dragging ? 'rgba(124,58,237,0.08)' : 'rgba(255,255,255,0.02)',
              transition: 'all 0.2s', borderRadius: 12
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              style={{ display: 'none' }}
              onChange={e => setFile(e.target.files[0])}
            />
            {file ? (
              <>
                <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
                <div style={{ fontWeight: 700, color: '#a855f7' }}>{file.name}</div>
                <div style={{ color: '#555', fontSize: 13, marginTop: 4 }}>
                  {(file.size / 1024).toFixed(1)} KB — click to change
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 40, marginBottom: 10 }}>📂</div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>Drop your resume here</div>
                <div style={{ color: '#555', fontSize: 13, marginTop: 6 }}>
                  or click to browse · PDF, DOCX, TXT
                </div>
              </>
            )}
          </div>
        </div>

        {/* Target Job */}
        <div>
          <label style={{ display: 'block', marginBottom: 10, fontWeight: 600, fontSize: 15 }}>
            🎯 Target Job
          </label>
          <textarea
            className="input-field"
            placeholder="e.g. 'Software Engineer at Google' or paste the full job description here..."
            value={targetJob}
            onChange={e => setTargetJob(e.target.value)}
            rows={4}
            required
            style={{ resize: 'vertical', lineHeight: 1.6 }}
          />
          <p style={{ margin: '8px 0 0', color: '#555', fontSize: 13 }}>
            💡 Tip: Paste the full job description for the most accurate analysis.
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 8, padding: '12px 16px', fontSize: 14, color: '#f87171'
          }}>
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          className="btn-primary"
          type="submit"
          disabled={loading || !file || !targetJob.trim()}
          style={{ width: '100%', padding: '16px', fontSize: 16 }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <span style={{
                width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: '#fff', borderRadius: '50%',
                display: 'inline-block', animation: 'spin-slow 0.8s linear infinite'
              }} />
              AI is analyzing your resume...
            </span>
          ) : '⚡ Analyze My Skills'}
        </button>
      </form>
    </div>
  )
}
