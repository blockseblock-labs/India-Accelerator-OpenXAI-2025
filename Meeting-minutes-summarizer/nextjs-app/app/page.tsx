'use client';

import { useState } from 'react';
import { jsPDF } from 'jspdf';

export default function Home() {
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const generateSummary = async () => {
    if (!transcript.trim()) {
      alert('Please enter a transcript');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('/api/meeting-minutes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      });
      const data = await response.json();
      setSummary(data.summary || 'No summary available.');
    } catch (error) {
      console.error('Error:', error);
      setSummary('Error generating summary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setTranscript('');
    setSummary('');
  };

  const downloadPDF = () => {
    if (!summary) return;

    const doc = new jsPDF();
    let yPos = 20;
    const lineHeight = 6;
    const pageHeight = 270;
    const leftMargin = 20;
    const rightMargin = 190;

    const cleanSummary = summary
      .replace(/\p{Emoji_Presentation}|\p{Emoji}\uFE0F/gu, '')
      .replace(/\*\*/g, '')
      .replace(/[·•▬─=]{3,}/g, '')
      .replace(/\s{3,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    const lines = cleanSummary.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const checkPageBreak = (requiredSpace = 15) => {
      if (yPos + requiredSpace > pageHeight) {
        doc.addPage();
        yPos = 20;
        return true;
      }
      return false;
    };

    const addSectionHeader = (text) => {
      checkPageBreak(20);
      yPos += 8;
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(30, 30, 30);
      
      const cleanText = text.replace(/^[\-\*]\s*/, '').toUpperCase();
      doc.text(cleanText, leftMargin, yPos);
      
      const textWidth = doc.getTextWidth(cleanText);
      doc.setLineWidth(0.8);
      doc.setDrawColor(30, 30, 30);
      doc.line(leftMargin, yPos + 2, leftMargin + textWidth, yPos + 2);
      
      yPos += 12;
    };

    const addBulletPoint = (text) => {
      checkPageBreak(10);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      
      const cleanText = text.replace(/^[\-\*]\s*/, '');
      const bulletText = '• ' + cleanText;
      
      const wrappedLines = doc.splitTextToSize(bulletText, rightMargin - leftMargin - 15);
      
      for (let i = 0; i < wrappedLines.length; i++) {
        if (i === 0) {
          doc.text(wrappedLines[i], leftMargin + 15, yPos);
        } else {
          checkPageBreak(8);
          doc.text(wrappedLines[i], leftMargin + 20, yPos);
        }
        yPos += lineHeight + 1;
      }
      yPos += 2;
    };

    const addParagraph = (text) => {
      if (!text || text.trim().length === 0) return;
      
      checkPageBreak(10);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      
      const wrappedLines = doc.splitTextToSize(text, rightMargin - leftMargin);
      
      wrappedLines.forEach(line => {
        checkPageBreak(8);
        doc.text(line, leftMargin, yPos);
        yPos += lineHeight + 1;
      });
      yPos += 3;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      const isHeader = (
        line.toLowerCase().includes('meeting summary') ||
        line.toLowerCase().includes('key discussion') ||
        line.toLowerCase().includes('discussion points') ||
        line.toLowerCase().includes('decisions made') ||
        line.toLowerCase().includes('action items') ||
        line.toLowerCase().includes('next steps') ||
        /^[A-Z\s]{3,}$/.test(line.trim())
      );
      
      const isBullet = /^[\-\*•]\s/.test(line.trim()) || line.trim().startsWith('- ') || line.trim().startsWith('* ');
      
      if (isHeader) {
        addSectionHeader(line);
      } else if (isBullet) {
        addBulletPoint(line);
      } else if (line.trim().length > 0) {
        addParagraph(line);
      }
    }

    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text(`Page ${i} of ${totalPages}`, 105, 285, { align: 'center' });
      
      doc.setLineWidth(0.3);
      doc.setDrawColor(150, 150, 150);
      doc.line(leftMargin, 280, rightMargin - 10, 280);
    }

    const fileName = `Meeting_Minutes_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a23 0%, #1a1a3e 25%, #2d1b69 50%, #4c1d95 75%, #581c87 100%)',
      padding: '2rem 1rem',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated Background Elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: '200px',
        height: '200px',
        background: 'radial-gradient(circle, rgba(139,92,246,0.4), rgba(139,92,246,0.1))',
        borderRadius: '50%',
        filter: 'blur(40px)',
        animation: 'float 6s ease-in-out infinite',
        zIndex: 0
      }} />
      
      <div style={{
        position: 'absolute',
        top: '20%',
        right: '10%',
        width: '150px',
        height: '150px',
        background: 'radial-gradient(circle, rgba(6,182,212,0.4), rgba(6,182,212,0.1))',
        borderRadius: '50%',
        filter: 'blur(30px)',
        animation: 'float 8s ease-in-out infinite reverse',
        zIndex: 0
      }} />

      <div style={{
        position: 'absolute',
        bottom: '15%',
        left: '15%',
        width: '180px',
        height: '180px',
        background: 'radial-gradient(circle, rgba(236,72,153,0.4), rgba(236,72,153,0.1))',
        borderRadius: '50%',
        filter: 'blur(35px)',
        animation: 'float 7s ease-in-out infinite',
        zIndex: 0
      }} />

      {/* Floating Circuit Elements */}
      <div style={{
        position: 'absolute',
        top: '30%',
        left: '20%',
        width: '60px',
        height: '60px',
        background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
        borderRadius: '12px',
        boxShadow: '0 0 30px rgba(6,182,212,0.5)',
        animation: 'pulse 3s ease-in-out infinite',
        zIndex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '24px',
        color: 'white'
      }}>
        ⚡
      </div>

      <div style={{
        position: 'absolute',
        top: '60%',
        right: '20%',
        width: '50px',
        height: '50px',
        background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
        borderRadius: '12px',
        boxShadow: '0 0 25px rgba(139,92,246,0.5)',
        animation: 'pulse 4s ease-in-out infinite',
        zIndex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px',
        color: 'white'
      }}>
        🤖
      </div>

      <div style={{
        position: 'absolute',
        bottom: '30%',
        right: '5%',
        width: '55px',
        height: '55px',
        background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
        borderRadius: '12px',
        boxShadow: '0 0 28px rgba(236,72,153,0.5)',
        animation: 'pulse 3.5s ease-in-out infinite',
        zIndex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '22px',
        color: 'white'
      }}>
        ✨
      </div>

      {/* Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: '4rem',
        position: 'relative',
        zIndex: 2
      }}>
        <h1 style={{
          fontSize: 'clamp(3rem, 8vw, 5rem)',
          fontWeight: '900',
          background: 'linear-gradient(135deg, #a855f7 0%, #06b6d4 50%, #ec4899 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          margin: 0,
          marginBottom: '1.5rem',
          letterSpacing: '-0.02em',
          textShadow: '0 0 50px rgba(168,85,247,0.5)',
          animation: 'glow 3s ease-in-out infinite alternate'
        }}>
          AI Meeting Summarizer
        </h1>
        <p style={{
          color: 'rgba(255,255,255,0.8)',
          fontSize: 'clamp(1.2rem, 3vw, 1.6rem)',
          margin: 0,
          fontWeight: '500',
          textShadow: '0 2px 10px rgba(0,0,0,0.5)'
        }}>
          Unlock boundless meeting insights. Let AI fuel your creative workflow.
        </p>
      </div>

      {/* Two Column Layout - Fixed Height */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 2,
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2rem',
        alignItems: 'start',
        minHeight: '700px'
      }}>
        {/* Input Card - Left Side */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.3)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          border: '1px solid rgba(139,92,246,0.3)',
          padding: '2.5rem',
          boxShadow: '0 25px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.1)',
          position: 'relative',
          overflow: 'hidden',
          height: '700px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Glowing border effect */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'linear-gradient(90deg, #8b5cf6, #06b6d4, #ec4899, #8b5cf6)',
            backgroundSize: '300% 300%',
            animation: 'gradientShift 3s ease infinite'
          }} />

          <div style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '2rem'
          }}>
            <div style={{
              width: '70px',
              height: '70px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '1.5rem',
              fontSize: '32px',
              boxShadow: '0 0 40px rgba(139,92,246,0.6)',
              color: 'white',
              animation: 'glow 2s ease-in-out infinite alternate'
            }}>
              📝
            </div>
            <div>
              <h2 style={{
                color: 'white',
                fontSize: '2.2rem',
                fontWeight: '800',
                margin: 0,
                marginBottom: '0.5rem',
                textShadow: '0 2px 10px rgba(0,0,0,0.5)'
              }}>
                Input Transcript
              </h2>
              <p style={{
                color: 'rgba(255,255,255,0.7)',
                margin: 0,
                fontSize: '1.1rem'
              }}>
                Paste your meeting content below
              </p>
            </div>
          </div>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Paste your meeting transcript here..."
            style={{
              flex: 1,
              width: '100%',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid rgba(139,92,246,0.3)',
              background: 'rgba(15, 23, 42, 0.5)',
              color: 'white',
              fontSize: '1rem',
              resize: 'none',
              fontFamily: 'inherit',
              outline: 'none',
              boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.3)',
              marginBottom: '2rem',
              transition: 'all 0.3s ease'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#8b5cf6'
              e.target.style.boxShadow = '0 0 20px rgba(139,92,246,0.4), inset 0 2px 10px rgba(0, 0, 0, 0.3)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(139,92,246,0.3)'
              e.target.style.boxShadow = 'inset 0 2px 10px rgba(0, 0, 0, 0.3)'
            }}
          />

          <div style={{
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={generateSummary}
              disabled={loading || !transcript.trim()}
              style={{
                flex: '1',
                minWidth: '200px',
                background: loading || !transcript.trim()
                  ? 'rgba(71, 85, 105, 0.5)' 
                  : 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '16px',
                padding: '1.2rem 2rem',
                fontSize: '1.1rem',
                fontWeight: '700',
                cursor: loading || !transcript.trim() ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                opacity: loading || !transcript.trim() ? 0.7 : 1,
                boxShadow: loading || !transcript.trim() 
                  ? 'none' 
                  : '0 0 30px rgba(139,92,246,0.5)',
                transform: 'translateY(0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
              onMouseEnter={(e) => {
                if (!loading && transcript.trim()) {
                  e.target.style.transform = 'translateY(-3px)'
                  e.target.style.boxShadow = '0 0 40px rgba(139,92,246,0.7)'
                }
              }}
              onMouseLeave={(e) => {
                if (!loading && transcript.trim()) {
                  e.target.style.transform = 'translateY(0)'
                  e.target.style.boxShadow = '0 0 30px rgba(139,92,246,0.5)'
                }
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid transparent',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  Generating...
                </>
              ) : (
                '🚀 Generate Summary'
              )}
            </button>

            <button
              onClick={clearAll}
              style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '16px',
                padding: '1.2rem',
                fontSize: '1.1rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                minWidth: '60px',
                boxShadow: '0 0 25px rgba(236,72,153,0.5)',
                transform: 'translateY(0)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-3px)'
                e.target.style.boxShadow = '0 0 35px rgba(236,72,153,0.7)'
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)'
                e.target.style.boxShadow = '0 0 25px rgba(236,72,153,0.5)'
              }}
            >
              🗑️
            </button>
          </div>
        </div>

        {/* Output Card - Right Side - Always Visible */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.3)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          border: '1px solid rgba(6,182,212,0.3)',
          padding: '2.5rem',
          boxShadow: '0 25px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.1)',
          position: 'relative',
          overflow: 'hidden',
          height: '700px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'linear-gradient(90deg, #06b6d4, #8b5cf6, #ec4899, #06b6d4)',
            backgroundSize: '300% 300%',
            animation: 'gradientShift 3s ease infinite'
          }} />

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '2rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                width: '70px',
                height: '70px',
                borderRadius: '20px',
                background: 'linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '1.5rem',
                fontSize: '32px',
                boxShadow: '0 0 40px rgba(6,182,212,0.6)',
                color: 'white',
                animation: 'glow 2s ease-in-out infinite alternate'
              }}>
                📋
              </div>
              <div>
                <h2 style={{
                  color: 'white',
                  fontSize: '2.2rem',
                  fontWeight: '800',
                  margin: 0,
                  marginBottom: '0.5rem',
                  textShadow: '0 2px 10px rgba(0,0,0,0.5)'
                }}>
                  Meeting Summary
                </h2>
                <p style={{
                  color: 'rgba(255,255,255,0.7)',
                  margin: 0,
                  fontSize: '1.1rem'
                }}>
                  AI-generated insights
                </p>
              </div>
            </div>

            {!loading && summary && (
              <button
                onClick={downloadPDF}
                style={{
                  background: 'linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '1rem 1.5rem',
                  fontSize: '1rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 0 25px rgba(6,182,212,0.5)',
                  transform: 'translateY(0)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-3px)'
                  e.target.style.boxShadow = '0 0 35px rgba(6,182,212,0.7)'
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)'
                  e.target.style.boxShadow = '0 0 25px rgba(6,182,212,0.5)'
                }}
              >
                📄 Download PDF
              </button>
            )}
          </div>

          <div style={{
            flex: 1,
            background: 'rgba(15, 23, 42, 0.5)',
            borderRadius: '16px',
            padding: '2rem',
            overflowY: 'auto',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'white',
            fontSize: '1rem',
            lineHeight: '1.6',
            whiteSpace: 'pre-wrap',
            fontFamily: 'inherit',
            boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: loading ? 'center' : 'flex-start',
            justifyContent: loading ? 'center' : 'flex-start'
          }}>
            {loading ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1.5rem'
              }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  border: '3px solid rgba(139,92,246,0.3)',
                  borderTop: '3px solid #8b5cf6',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  boxShadow: '0 0 20px rgba(139,92,246,0.5)'
                }} />
                <p style={{ 
                  color: 'rgba(255,255,255,0.8)', 
                  margin: 0,
                  fontSize: '1.1rem',
                  textAlign: 'center'
                }}>
                  AI is analyzing your meeting transcript...
                </p>
              </div>
            ) : summary ? (
              summary
            ) : (
              <div style={{
                textAlign: 'center',
                color: 'rgba(255,255,255,0.5)',
                fontSize: '1.1rem'
              }}>
                Your meeting summary will appear here...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        textAlign: 'center',
        marginTop: '4rem',
        position: 'relative',
        zIndex: 2
      }}>
        <p style={{
          color: 'rgba(255,255,255,0.6)',
          fontSize: '1rem',
          margin: 0,
          textShadow: '0 2px 10px rgba(0,0,0,0.5)'
        }}>
          🤖 Powered by AI • Built with Next.js ⚡
        </p>
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        
        @keyframes glow {
          0% { text-shadow: 0 0 20px rgba(168,85,247,0.5); }
          100% { text-shadow: 0 0 30px rgba(168,85,247,0.8); }
        }
        
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        *::-webkit-scrollbar {
          width: 8px;
        }
        
        *::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 4px;
        }
        
        *::-webkit-scrollbar-thumb {
          background: rgba(139,92,246,0.6);
          border-radius: 4px;
        }
        
        *::-webkit-scrollbar-thumb:hover {
          background: rgba(139,92,246,0.8);
        }
      `}</style>
    </div>
  );
}
