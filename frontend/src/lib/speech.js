// Browser-native voice (free). Works best in Chrome / Edge.
const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

export const canListen = Boolean(SR)
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export function startListening({ onText, onEnd }) {
  if (!SR) return null
  const rec = new SR()
  rec.lang = 'en-IN'
  rec.interimResults = true
  rec.continuous = true
  let finalText = ''
  rec.onresult = (e) => {
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript
      if (e.results[i].isFinal) finalText += t + ' '
      else interim += t
    }
    onText((finalText + interim).trim())
  }
  rec.onend = () => onEnd && onEnd()
  rec.onerror = () => onEnd && onEnd()
  rec.start()
  return rec
}

export function speak(text) {
  if (!canSpeak) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.rate = 1
  window.speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel()
}
