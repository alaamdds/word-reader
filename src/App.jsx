import { useState, useRef } from "react";

const LANGUAGES = [
  { code: "ar", lang: "ar-SA", label: "العربية", dir: "rtl", placeholder: "اكتب أو الصق النص هنا...", startLabel: "ابدأ", font: "Amiri" },
  { code: "fr", lang: "fr-FR", label: "Français", dir: "ltr", placeholder: "Écris ou colle ton texte ici...", startLabel: "Démarrer", font: "Playfair Display" },
  { code: "en", lang: "en-US", label: "English",  dir: "ltr", placeholder: "Type or paste your text here...", startLabel: "Start", font: "Playfair Display" },
];

export default function WordReader() {
  const [text, setText] = useState("");
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isDone, setIsDone] = useState(false);
  const [gap, setGap] = useState(3);
  const [langCode, setLangCode] = useState("ar");
  const stoppedRef = useRef(false);
  const timeoutRef = useRef(null);

  const lang = LANGUAGES.find((l) => l.code === langCode);

  const getVoice = (langTag) => {
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang === langTag) ||
      voices.find((v) => v.lang.startsWith(langTag.split("-")[0])) ||
      null
    );
  };

  const speakWord = (word, onDone) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utt = new SpeechSynthesisUtterance(word);
    const voice = getVoice(lang.lang);
    if (voice) utt.voice = voice;
    utt.lang = lang.lang;
    utt.rate = 0.85;
    utt.onend = onDone;
    utt.onerror = onDone;
    synth.speak(utt);
  };

  const playFrom = (wordList, index, gapMs) => {
    if (stoppedRef.current || index >= wordList.length) {
      if (!stoppedRef.current) setIsDone(true);
      return;
    }
    setCurrentIndex(index);
    speakWord(wordList[index], () => {
      if (stoppedRef.current) return;
      timeoutRef.current = setTimeout(() => playFrom(wordList, index + 1, gapMs), gapMs);
    });
  };

  const start = () => {
    const wordList = text.trim().split(/\s+/).filter(Boolean);
    if (!wordList.length) return;
    stoppedRef.current = false;
    setIsDone(false);
    setWords(wordList);
    setCurrentIndex(-1);
    setTimeout(() => playFrom(wordList, 0, gap * 1000), 120);
  };

  const reset = () => {
    stoppedRef.current = true;
    clearTimeout(timeoutRef.current);
    window.speechSynthesis?.cancel();
    setIsDone(false);
    setCurrentIndex(-1);
    setWords([]);
    setText("");
  };

  const progress = words.length > 0 ? ((currentIndex + 1) / words.length) * 100 : 0;
  const currentWord = currentIndex >= 0 ? words[currentIndex] : "";
  const isArabic = langCode === "ar";

  return (
    <div style={{
      minHeight: "100vh",
      background: "#080810",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem",
      position: "relative",
      overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Playfair+Display:wght@400;700&family=Rajdhani:wght@300;400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(80px);
        }

        .word-display {
          font-size: clamp(3rem, 13vw, 7.5rem);
          color: #f0e8d0;
          text-align: center;
          line-height: 1.2;
          text-shadow: 0 0 80px rgba(210,170,90,0.2);
          animation: pop 0.25s cubic-bezier(0.22,1,0.36,1) both;
          max-width: 700px;
          word-break: break-word;
        }

        .word-display.arabic { font-family: 'Amiri', serif; direction: rtl; }
        .word-display.latin  { font-family: 'Playfair Display', serif; direction: ltr; }

        @keyframes pop {
          from { opacity: 0; transform: scale(0.88) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }

        .controls-panel {
          width: 100%;
          max-width: 500px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.2rem;
        }

        textarea {
          width: 100%;
          height: 120px;
          background: #0e0e1c;
          border: 1px solid #1c1c30;
          border-radius: 4px;
          color: #c8b890;
          font-size: 1.1rem;
          padding: 0.9rem 1.1rem;
          resize: none;
          outline: none;
          line-height: 1.8;
          transition: border-color 0.2s;
        }

        textarea.arabic { font-family: 'Amiri', serif; direction: rtl; }
        textarea.latin  { font-family: 'Playfair Display', serif; direction: ltr; }
        textarea:focus  { border-color: #2e2e50; }
        textarea::placeholder { color: #252535; }

        .row {
          display: flex;
          align-items: center;
          gap: 1rem;
          width: 100%;
          justify-content: space-between;
        }

        /* Language selector */
        .lang-group {
          display: flex;
          gap: 0.4rem;
        }

        .lang-btn {
          font-family: 'Rajdhani', sans-serif;
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          padding: 0.4rem 0.9rem;
          background: transparent;
          border: 1px solid #1c1c30;
          color: #3a3a5a;
          cursor: pointer;
          border-radius: 2px;
          transition: all 0.15s;
          text-transform: uppercase;
        }

        .lang-btn.active {
          border-color: #7a5a20;
          color: #c8a050;
          background: rgba(120,90,30,0.08);
        }

        .lang-btn:hover:not(.active) {
          border-color: #2e2e48;
          color: #5a5a7a;
        }

        /* Gap control */
        .gap-control {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }

        .gap-label {
          font-family: 'Rajdhani', sans-serif;
          font-size: 0.6rem;
          letter-spacing: 0.25em;
          color: #3a3a5a;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .gap-value {
          font-family: 'Rajdhani', sans-serif;
          font-size: 0.8rem;
          color: #c8a050;
          min-width: 2.5rem;
          text-align: center;
        }

        input[type=range] {
          -webkit-appearance: none;
          appearance: none;
          width: 110px;
          height: 1px;
          background: #1c1c30;
          outline: none;
          cursor: pointer;
        }

        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #c8a050;
          cursor: pointer;
          transition: transform 0.1s;
        }

        input[type=range]::-webkit-slider-thumb:hover { transform: scale(1.3); }
        input[type=range]::-moz-range-thumb {
          width: 12px; height: 12px;
          border-radius: 50%;
          background: #c8a050;
          border: none;
          cursor: pointer;
        }

        .btn-start {
          font-family: 'Rajdhani', sans-serif;
          font-weight: 500;
          letter-spacing: 0.35em;
          font-size: 0.85rem;
          padding: 0.75rem 3.5rem;
          background: transparent;
          border: 1px solid #7a5a20;
          color: #c8a050;
          cursor: pointer;
          border-radius: 2px;
          transition: all 0.2s;
          text-transform: uppercase;
        }

        .btn-start:hover:not(:disabled) {
          background: rgba(120,90,30,0.1);
          border-color: #c8a050;
        }

        .btn-start:disabled {
          border-color: #1c1c28;
          color: #282838;
          cursor: not-allowed;
        }

        .progress-wrap {
          width: 100%;
          max-width: 500px;
        }

        .progress-bar {
          height: 1px;
          background: #141422;
          width: 100%;
          position: relative;
          margin-bottom: 0.5rem;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #7a5a20, #c8a050);
          transition: width 0.35s ease;
          position: absolute; top: 0; left: 0;
        }

        .counter {
          font-family: 'Rajdhani', sans-serif;
          font-size: 0.58rem;
          color: #2e2e48;
          letter-spacing: 0.2em;
          text-align: right;
        }

        .btn-reset {
          font-family: 'Rajdhani', sans-serif;
          font-weight: 300;
          letter-spacing: 0.3em;
          font-size: 0.65rem;
          padding: 0.45rem 1.6rem;
          background: transparent;
          border: 1px solid #161626;
          color: #2e2e48;
          cursor: pointer;
          border-radius: 2px;
          transition: all 0.2s;
          text-transform: uppercase;
        }

        .btn-reset:hover { border-color: #2e2e48; color: #5a5a7a; }

        .done-badge {
          font-family: 'Rajdhani', sans-serif;
          font-size: 0.58rem;
          letter-spacing: 0.4em;
          color: #3a3a5a;
          text-transform: uppercase;
          margin-bottom: 0.5rem;
        }
      `}</style>

      {/* Background orbs */}
      <div className="orb" style={{ width:500, height:500, background:"rgba(140,100,40,0.04)", top:"50%", left:"50%", transform:"translate(-50%,-50%)" }} />
      <div className="orb" style={{ width:200, height:200, background:"rgba(60,40,120,0.05)", top:"20%", left:"15%" }} />

      {words.length === 0 ? (
        <div className="controls-panel">

          {/* Language + gap row */}
          <div className="row">
            <div className="lang-group">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  className={`lang-btn ${langCode === l.code ? "active" : ""}`}
                  onClick={() => setLangCode(l.code)}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <div className="gap-control">
              <span className="gap-label">Gap</span>
              <input
                type="range"
                min={1} max={10} step={0.5}
                value={gap}
                onChange={(e) => setGap(parseFloat(e.target.value))}
              />
              <span className="gap-value">{gap}s</span>
            </div>
          </div>

          <textarea
            className={isArabic ? "arabic" : "latin"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={lang.placeholder}
          />

          <button
            className="btn-start"
            onClick={start}
            disabled={!text.trim()}
          >
            {lang.startLabel}
          </button>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"2rem", width:"100%" }}>

          {/* Word display */}
          <div style={{ minHeight:160, display:"flex", alignItems:"center", justifyContent:"center", width:"100%", padding:"0 1rem" }}>
            {currentWord
              ? <div key={currentIndex} className={`word-display ${isArabic ? "arabic" : "latin"}`}>{currentWord}</div>
              : null
            }
          </div>

          {/* Progress */}
          <div className="progress-wrap">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width:`${progress}%` }} />
            </div>
            <div className="counter">{currentIndex + 1} / {words.length}</div>
          </div>

          {isDone && <div className="done-badge">{isArabic ? "انتهى" : "Done"}</div>}

          <button className="btn-reset" onClick={reset}>Reset</button>
        </div>
      )}
    </div>
  );
}
