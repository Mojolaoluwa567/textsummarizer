"use client";

import { useState } from "react";

type LengthType = "short" | "medium" | "detailed";

export default function Page() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("Your summary will appear here.");
  const [length, setLength] = useState<LengthType>("medium");
  const [loading, setLoading] = useState(false);

  const [originalCount, setOriginalCount] = useState(0);
  const [summaryCount, setSummaryCount] = useState(0);
  const [compression, setCompression] = useState("0");
  const [readingTime, setReadingTime] = useState("0.00");

  /* ===============================
     STATS CALCULATION
  =============================== */
  function calculateStats(original: string, summarized: string) {
    const oWords = original.trim() ? original.trim().split(/\s+/).length : 0;

    const sWords = summarized.trim()
      ? summarized.trim().split(/\s+/).length
      : 0;

    const comp = oWords ? ((sWords / oWords) * 100).toFixed(1) : "0";
    const read = (sWords / 200).toFixed(2);

    setOriginalCount(oWords);
    setSummaryCount(sWords);
    setCompression(comp);
    setReadingTime(read);
  }

  /* ===============================
     SUMMARIZE
  =============================== */
  async function summarizeText() {
    if (!text.trim()) return;

    const wordCount = text.split(/\s+/).length;

    if (wordCount <= 50) {
      setSummary("🟢 Text is already short enough.");
      calculateStats(text, text);
      return;
    }

    setLoading(true);
    setSummary("Summarizing...");

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, maxLength: length }),
      });

      const data = await res.json();

      if (!res.ok || !data.summary) {
        setSummary("❌ Failed to summarize.");
        return;
      }

      setSummary(data.summary);
      calculateStats(text, data.summary);
    } catch {
      setSummary("❌ Server error.");
    } finally {
      setLoading(false);
    }
  }

  /* ===============================
     COPY
  =============================== */
  async function copySummary() {
    await navigator.clipboard.writeText(summary);
  }

  /* ===============================
     DOWNLOAD
  =============================== */
  function downloadSummary() {
    const blob = new Blob([summary], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "summary.txt";
    a.click();

    URL.revokeObjectURL(url);
  }

  return (
    <>
      {/* Background video */}
      <video autoPlay muted loop playsInline id="bg-video">
        <source src="/video/backgroundvideo.mp4" type="video/mp4" />
      </video>

      <main className="page">
        <header className="title">
          <h1>AI Text Summarizer</h1>
        </header>

        <section className="card">
          <div className="card-inner">
            {/* ORIGINAL */}
            <div className="panel panel-left">
              <div className="panel-header">Original</div>
              <textarea
                className="input-area"
                placeholder="Paste your text here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            {/* SUMMARY */}
            <div className="panel panel-right">
              <div className="panel-header">Summary</div>

              <div className="output-area">{summary}</div>

              <div className="controls">
                <label className="label">Summary length</label>
                <select
                  className="length-select"
                  value={length}
                  onChange={(e) => setLength(e.target.value as LengthType)}
                >
                  <option value="short">Short — 1–2 lines</option>
                  <option value="medium">Medium — 1 paragraph</option>
                  <option value="detailed">Detailed — longer</option>
                </select>
              </div>

              {/* STATS */}
              <div className="stats">
                <div>
                  <strong>Original:</strong> {originalCount} words
                </div>
                <div>
                  <strong>Summary:</strong> {summaryCount} words
                </div>
                <div>
                  <strong>Compression:</strong> {compression}%
                </div>
                <div>
                  <strong>Reading time:</strong> {readingTime} min
                </div>
              </div>

              <div className="actions">
                <button className="btn small" onClick={copySummary}>
                  Copy
                </button>
                <button className="btn small muted" onClick={downloadSummary}>
                  Download .txt
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SUMMARIZE BUTTON */}
        <article>
          <div className="light-button">
            <button
              className={`summarize-btn ${loading ? "loading" : "ready"}`}
              onClick={summarizeText}
              disabled={loading}
            >
              <div className="light-holder">
                <div className="dot" />
                <div className="light" />
              </div>
              <div className="button-holder">
                <p>{loading ? "Summarizing..." : "Summarize"}</p>
              </div>
            </button>
          </div>
        </article>

        <footer className="foot">
          <small>MADEBYJAY</small>
        </footer>
      </main>
    </>
  );
}
