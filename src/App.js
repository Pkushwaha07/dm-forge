import { useState, useRef } from "react";

const NICHE_PROMPTS = {
  medspa: "Med Spa / Aesthetic Clinic",
  dental: "Dental Clinic",
  fitness: "Fitness Coach / Gym",
  realestate: "Real Estate Agent",
  restaurant: "Restaurant / Cafe",
  coach: "Business / Life Coach",
  ecommerce: "E-commerce / Product Brand",
  other: "Other Business",
};

const DM_TONES = {
  professional: "Professional & Direct",
  friendly: "Warm & Friendly",
  curious: "Curious & Conversational",
};

export default function App() {
  const [handle, setHandle] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [niche, setNiche] = useState("medspa");
  const [tone, setTone] = useState("friendly");
  const [painPoint, setPainPoint] = useState("");
  const [screenshot, setScreenshot] = useState(null);
  const [screenshotBase64, setScreenshotBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const handleScreenshot = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScreenshot(file);
    const reader = new FileReader();
    reader.onload = (ev) => setScreenshotBase64(ev.target.result.split(",")[1]);
    reader.readAsDataURL(file);
  };

  const generateDM = async () => {
    if (!handle && !businessName) {
      setError("Please enter at least a handle or business name.");
      return;
    }
    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const systemPrompt = `You are a young freelance designer writing real Instagram DMs to potential clients. You write exactly like a real person texting — casual, direct, a little imperfect. NOT a marketer, NOT a copywriter bot.

RULES you never break:
- No fancy words like "refined aesthetic", "elevated vibe", "cohesive presence", "bespoke", "leveraging" — these scream template
- No over-the-top compliments like "love what you're building" or "stunning feed" — owners see through this instantly
- One specific observation only — something you actually noticed, not a generic problem
- Never say "I help X businesses do Y" — too salesy
- Short. 3-4 lines max for the DM. Like a real text message.
- End with ONE simple question or a free mockup offer — low commitment, easy to say yes to
- Sound like someone who actually looked at their page for 2 minutes, not someone running a 500-DM blast
- Mild imperfection is fine — real humans don't write perfect copy`;

      const userPrompt = `Write a cold Instagram DM from a freelance designer offering Website + Brand Identity services.

Business Handle: @${handle || "unknown"}
Business Name: ${businessName || "the business"}
Niche: ${NICHE_PROMPTS[niche]}
Tone: ${DM_TONES[tone]}
${painPoint ? `Specific thing I noticed about them: ${painPoint}` : ""}
${screenshotBase64 ? "Screenshot of their Instagram/website attached — use visual details from it to make the DM specific." : ""}

The DM must:
- Open with ONE specific thing noticed about their business (from the pain point or screenshot — not generic praise)
- Point out the gap between their actual quality and their online presence in a casual, non-pushy way
- Offer something concrete and free (like a quick homepage mockup) as the CTA — not "let me know if interested"
- Feel like a real person wrote it, not a marketing agency
- Be MAX 4 lines. No paragraphs. No bullet points.

Also write:
1. A follow-up DM (2-3 lines, casual) to send after 3 days of no reply — acknowledge they might be busy, keep it light
2. An email subject line that doesn't sound like spam (no "quick question" or "collab opportunity")

Respond ONLY with this JSON, no extra text:
{
  "dm": "...",
  "followup": "...",
  "emailSubject": "..."
}`;

      const messages = screenshotBase64
        ? [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: "image/jpeg",
                    data: screenshotBase64,
                  },
                },
                { type: "text", text: userPrompt },
              ],
            },
          ]
        : [{ role: "user", content: userPrompt }];

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: systemPrompt,
          messages,
        }),
      });

      const data = await response.json();
      const text = data.content.map((i) => i.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error(err);
    }
    setLoading(false);
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", background: "#0a0a0f", color: "#f0ede8" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@700;800&display=swap" rel="stylesheet" />

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: #c8f060; color: #0a0a0f; }
        input, textarea, select { outline: none; }
        .glow { box-shadow: 0 0 40px rgba(200, 240, 96, 0.08); }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp 0.5s ease forwards; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        .pulse { animation: pulse 1.5s ease infinite; }
        .tab:hover { background: rgba(200,240,96,0.06); }
        .tab.active { background: rgba(200,240,96,0.12); border-color: #c8f060 !important; color: #c8f060; }
        .generate-btn:hover { background: #d4f56e; transform: translateY(-1px); box-shadow: 0 8px 30px rgba(200,240,96,0.25); }
        .generate-btn:active { transform: translateY(0); }
        .copy-btn:hover { background: rgba(200,240,96,0.1); color: #c8f060; }
        textarea:focus, input:focus, select:focus { border-color: rgba(200,240,96,0.4) !important; background: rgba(255,255,255,0.04) !important; }
        .upload-zone:hover { border-color: rgba(200,240,96,0.3); background: rgba(200,240,96,0.04); cursor: pointer; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 24px", display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: "#c8f060", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 16 }}>⚡</span>
        </div>
        <div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, letterSpacing: "-0.3px" }}>DM Forge</div>
          <div style={{ fontSize: 11, color: "rgba(240,237,232,0.4)", marginTop: 1 }}>by @priyanshudzin</div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 11, color: "rgba(240,237,232,0.3)", background: "rgba(200,240,96,0.08)", border: "1px solid rgba(200,240,96,0.15)", padding: "4px 10px", borderRadius: 20 }}>
          AI-Powered Outreach
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "32px 20px" }}>

        {/* Hero */}
        <div style={{ marginBottom: 36, textAlign: "center" }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 28, lineHeight: 1.15, marginBottom: 10, letterSpacing: "-0.5px" }}>
            Turn any brand into a<br />
            <span style={{ color: "#c8f060" }}>killer cold DM</span>
          </div>
          <div style={{ fontSize: 13, color: "rgba(240,237,232,0.45)", lineHeight: 1.6 }}>
            Paste a handle or upload a screenshot — get a personalized outreach message in seconds
          </div>
        </div>

        {/* Form Card */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: "24px", marginBottom: 16 }} className="glow">

          {/* Row 1: Handle + Business Name */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 11, color: "rgba(240,237,232,0.45)", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Instagram Handle</label>
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@glowmedspa"
                style={{ width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "10px 12px", color: "#f0ede8", fontSize: 13 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: "rgba(240,237,232,0.45)", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Business Name</label>
              <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Glow Med Spa"
                style={{ width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "10px 12px", color: "#f0ede8", fontSize: 13 }}
              />
            </div>
          </div>

          {/* Niche Tabs */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: "rgba(240,237,232,0.45)", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Niche</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {Object.entries(NICHE_PROMPTS).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setNiche(key)}
                  className={`tab ${niche === key ? "active" : ""}`}
                  style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.08)", background: "transparent", color: "rgba(240,237,232,0.6)", cursor: "pointer", transition: "all 0.15s" }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Tone */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: "rgba(240,237,232,0.45)", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Tone</label>
            <div style={{ display: "flex", gap: 6 }}>
              {Object.entries(DM_TONES).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setTone(key)}
                  className={`tab ${tone === key ? "active" : ""}`}
                  style={{ fontSize: 11, padding: "5px 14px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.08)", background: "transparent", color: "rgba(240,237,232,0.6)", cursor: "pointer", transition: "all 0.15s" }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Pain Point */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: "rgba(240,237,232,0.45)", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
              What did you notice about them? <span style={{ color: "rgba(240,237,232,0.25)" }}>(optional but powerful)</span>
            </label>
            <textarea
              value={painPoint}
              onChange={(e) => setPainPoint(e.target.value)}
              placeholder="e.g. No booking link in bio, website looks like 2019, last post was 3 months ago, no prices listed..."
              rows={2}
              style={{ width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "10px 12px", color: "#f0ede8", fontSize: 13, resize: "none", lineHeight: 1.5 }}
            />
          </div>

          {/* Screenshot Upload */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 11, color: "rgba(240,237,232,0.45)", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
              Screenshot <span style={{ color: "rgba(240,237,232,0.25)" }}>(optional — makes DM more personal)</span>
            </label>
            <div
              className="upload-zone"
              onClick={() => fileRef.current.click()}
              style={{ border: "1px dashed rgba(255,255,255,0.12)", borderRadius: 8, padding: "16px", textAlign: "center", transition: "all 0.15s" }}
            >
              {screenshot ? (
                <div style={{ fontSize: 12, color: "#c8f060" }}>✓ {screenshot.name}</div>
              ) : (
                <div style={{ fontSize: 12, color: "rgba(240,237,232,0.35)" }}>Click to upload Instagram page screenshot</div>
              )}
              <input ref={fileRef} type="file" accept="image/*" onChange={handleScreenshot} style={{ display: "none" }} />
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={generateDM}
            disabled={loading}
            className="generate-btn"
            style={{ width: "100%", background: loading ? "rgba(200,240,96,0.3)" : "#c8f060", color: "#0a0a0f", border: "none", borderRadius: 10, padding: "13px", fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", transition: "all 0.2s", letterSpacing: "0.2px" }}
          >
            {loading ? <span className="pulse">Generating your DM...</span> : "⚡ Generate Cold DM"}
          </button>

          {error && <div style={{ marginTop: 10, fontSize: 12, color: "#ff6b6b", textAlign: "center" }}>{error}</div>}
        </div>

        {/* Result */}
        {result && (
          <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: 12 }}>

            {/* Main DM */}
            <div style={{ background: "rgba(200,240,96,0.05)", border: "1px solid rgba(200,240,96,0.2)", borderRadius: 14, padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: "#c8f060", letterSpacing: "0.5px", textTransform: "uppercase", fontWeight: 600 }}>✦ Cold DM</div>
                <button
                  className="copy-btn"
                  onClick={() => copyText(result.dm)}
                  style={{ fontSize: 11, color: "rgba(240,237,232,0.5)", background: "transparent", border: "1px solid rgba(255,255,255,0.08)", padding: "4px 12px", borderRadius: 20, cursor: "pointer", transition: "all 0.15s" }}
                >
                  {copied ? "✓ Copied!" : "Copy"}
                </button>
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.75, color: "#f0ede8", whiteSpace: "pre-wrap" }}>{result.dm}</div>
            </div>

            {/* Follow Up */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: "rgba(240,237,232,0.45)", letterSpacing: "0.5px", textTransform: "uppercase" }}>Follow-up (after 3 days)</div>
                <button
                  className="copy-btn"
                  onClick={() => copyText(result.followup)}
                  style={{ fontSize: 11, color: "rgba(240,237,232,0.5)", background: "transparent", border: "1px solid rgba(255,255,255,0.08)", padding: "4px 12px", borderRadius: 20, cursor: "pointer", transition: "all 0.15s" }}
                >
                  Copy
                </button>
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.7, color: "rgba(240,237,232,0.7)", whiteSpace: "pre-wrap" }}>{result.followup}</div>
            </div>

            {/* Email Subject */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 11, color: "rgba(240,237,232,0.45)", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 4 }}>Email Subject Line</div>
                <div style={{ fontSize: 13, color: "rgba(240,237,232,0.8)" }}>{result.emailSubject}</div>
              </div>
              <button
                className="copy-btn"
                onClick={() => copyText(result.emailSubject)}
                style={{ fontSize: 11, color: "rgba(240,237,232,0.5)", background: "transparent", border: "1px solid rgba(255,255,255,0.08)", padding: "4px 12px", borderRadius: 20, cursor: "pointer", transition: "all 0.15s", flexShrink: 0 }}
              >
                Copy
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
