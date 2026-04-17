import { useRef, useState } from 'react'
import './App.css'

const emotions = [
  { key: 'warm', label: '따뜻하게', prompt: 'Speak warmly, softly, and reassuringly.', emoji: '💗' },
  { key: 'excited', label: '신나게', prompt: 'Speak brightly, energetically, and with playful excitement.', emoji: '✨' },
  { key: 'calm', label: '차분하게', prompt: 'Speak calmly, gently, and in a stable tone.', emoji: '🌿' },
  { key: 'dramatic', label: '드라마틱하게', prompt: 'Speak with dramatic emphasis and cinematic intensity.', emoji: '🎭' },
  { key: 'whisper', label: '속삭이듯', prompt: 'Speak like a gentle whisper, intimate and close.', emoji: '🌙' },
  { key: 'sad', label: '조금 슬프게', prompt: 'Speak delicately with restrained sadness and tenderness.', emoji: '🥺' },
]

const themes = [
  '퇴근 직전 마음을 다독이는 한 문장',
  '오늘 시작을 응원하는 한 문장',
  '조금 지친 사람에게 건네는 위로',
  'SF 영화 예고편 같은 짧은 문장',
  '짝사랑하는 사람에게 보내는 한 마디',
]

function App() {
  const audioRef = useRef(null)
  const [theme, setTheme] = useState(themes[0])
  const [text, setText] = useState('')
  const [selectedEmotion, setSelectedEmotion] = useState(emotions[0].key)
  const [status, setStatus] = useState('문장을 먼저 만들거나 직접 적어봐.')
  const [audioUrl, setAudioUrl] = useState('')
  const [audioMimeType, setAudioMimeType] = useState('audio/wav')
  const [loadingScript, setLoadingScript] = useState(false)
  const [loadingAudio, setLoadingAudio] = useState(false)
  const [error, setError] = useState('')

  const revokeAudio = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl('')
      setAudioMimeType('audio/wav')
    }
  }

  const decodeAudioToBlobUrl = (audioBase64, mimeType = 'audio/wav') => {
    const binary = Uint8Array.from(atob(audioBase64), (char) => char.charCodeAt(0))
    const blob = new Blob([binary], { type: mimeType })
    return URL.createObjectURL(blob)
  }

  const handleGenerateText = async () => {
    setLoadingScript(true)
    setError('')
    setStatus('짧은 문장을 만드는 중이야...')

    try {
      const response = await fetch('/api/emotion-reader', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'generate-text',
          theme,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '문장 생성에 실패했어.')

      setText(data.text)
      setStatus('문장 준비됐어. 이제 감정을 골라 낭독해봐.')
    } catch (err) {
      setError(err.message)
      setStatus('문장 생성 중 문제가 생겼어.')
    } finally {
      setLoadingScript(false)
    }
  }

  const handleGenerateAudio = async () => {
    if (!text.trim()) {
      setError('먼저 낭독할 문장을 준비해줘.')
      return
    }

    const emotion = emotions.find((item) => item.key === selectedEmotion) || emotions[0]

    setLoadingAudio(true)
    setError('')
    setStatus(`${emotion.label} 톤으로 낭독하는 중이야...`)
    revokeAudio()

    try {
      const response = await fetch('/api/emotion-reader', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'generate-audio',
          text,
          emotionPrompt: emotion.prompt,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '오디오 생성에 실패했어.')

      const resolvedMimeType = data.mimeType || 'audio/wav'
      const url = decodeAudioToBlobUrl(data.audioBase64, resolvedMimeType)
      setAudioMimeType(resolvedMimeType)
      setAudioUrl(url)
      setStatus(`완성됐어. ${emotion.label} 버전으로 들어봐.`)

      window.setTimeout(() => {
        audioRef.current?.load()
      }, 0)
    } catch (err) {
      setError(err.message)
      setStatus('오디오 생성 중 문제가 생겼어.')
    } finally {
      setLoadingAudio(false)
    }
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow">0417 Emotion Reader</span>
          <h1>감정 낭독기</h1>
          <p>
            짧은 문장을 만든 뒤 원하는 감정을 골라, Gemini TTS가 그 분위기 그대로 읽어주는 감성 웹앱이야.
          </p>
        </div>

        <div className="status-card">
          <span className="status-label">Status</span>
          <strong>{loadingScript || loadingAudio ? '작동 중...' : '준비 완료'}</strong>
          <p>{status}</p>
          {error && <small>{error}</small>}
        </div>
      </section>

      <section className="app-grid">
        <section className="panel form-panel">
          <div className="theme-card">
            <div>
              <h2>1. 문장 만들기</h2>
              <p>원하는 분위기의 짧은 문장을 먼저 준비해.</p>
            </div>

            <label>
              <span>문장 주제</span>
              <select value={theme} onChange={(event) => setTheme(event.target.value)}>
                {themes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <button type="button" className="primary-button" onClick={handleGenerateText} disabled={loadingScript}>
              {loadingScript ? '문장 생성 중...' : '문장 생성하기'}
            </button>
          </div>

          <label>
            <span>문장</span>
            <textarea
              rows="7"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="문장을 직접 적어도 돼"
            />
          </label>
        </section>

        <section className="panel emotion-panel">
          <div>
            <h2>2. 감정 선택</h2>
            <p>같은 문장도 감정에 따라 완전히 다른 인상으로 들려.</p>
          </div>

          <div className="emotion-grid">
            {emotions.map((emotion) => (
              <button
                key={emotion.key}
                type="button"
                className={emotion.key === selectedEmotion ? 'emotion-button active' : 'emotion-button'}
                onClick={() => setSelectedEmotion(emotion.key)}
              >
                <strong>
                  {emotion.emoji} {emotion.label}
                </strong>
                <span>{emotion.prompt}</span>
              </button>
            ))}
          </div>

          <button type="button" className="primary-button" onClick={handleGenerateAudio} disabled={loadingAudio}>
            {loadingAudio ? '낭독 생성 중...' : '이 감정으로 낭독하기'}
          </button>
        </section>
      </section>

      <section className="panel output-panel">
        <div className="output-head">
          <h2>3. 들어보기</h2>
          <p>원하는 버전이 나오면 저장해도 돼.</p>
        </div>

        <audio ref={audioRef} controls className="audio-player" src={audioUrl || undefined} />

        {audioUrl ? (
          <a className="download-button" href={audioUrl} download={`emotion-reader.${extensionFromMime(audioMimeType)}`}>
            오디오 파일 다운로드
          </a>
        ) : (
          <p className="empty-copy">아직 생성된 오디오가 없어.</p>
        )}
      </section>
    </main>
  )
}

function extensionFromMime(mimeType) {
  if (mimeType.includes('mpeg')) return 'mp3'
  if (mimeType.includes('ogg')) return 'ogg'
  return 'wav'
}

export default App
