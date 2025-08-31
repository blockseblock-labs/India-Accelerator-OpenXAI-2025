import React, { useState } from 'react'

export default function Editor({ onAnalyze, loading, analysis }){
  const [text, setText] = useState('')

  return (
    <div className="card">
      <textarea
        placeholder="Paste your essay here..."
        value={text}
        onChange={e => setText(e.target.value)}
        rows={12}
      />
      <div style={{display:'flex', gap: '8px', marginTop:8}}>
        <button onClick={()=>onAnalyze(text)} disabled={loading||!text}>Analyze</button>
        <button onClick={()=>{ setText(''); }}>Clear</button>
      </div>

      <div style={{marginTop:16}}>
        {loading && <div className="muted">Analyzing…</div>}
        {analysis && analysis.error && <div className="error">Error: {analysis.error}</div>}
        {analysis && !analysis.error && (
          <div>
            <h3>Results {analysis.demo ? '(demo)' : ''}</h3>
            <p><strong>Score:</strong> {analysis.score ?? 'N/A'}</p>
            <section>
              <h4>Grammar</h4>
              <ul>
                {(analysis.grammar || []).map((g,i)=>(
                  <li key={i}><strong>{g.issue}</strong>: {g.suggestion}</li>
                ))}
              </ul>
            </section>
            <section>
              <h4>Structure</h4>
              <ul>
                {(analysis.structure || []).map((g,i)=>(
                  <li key={i}><strong>{g.issue}</strong>: {g.suggestion}</li>
                ))}
              </ul>
            </section>
            <section>
              <h4>Tone</h4>
              <ul>
                {(analysis.tone || []).map((g,i)=>(
                  <li key={i}><strong>{g.issue}</strong>: {g.suggestion}</li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
