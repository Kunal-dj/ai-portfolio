import { useState } from "react";

function JobMatch() {
  const [jd, setJd] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleMatch() {
    if (!jd.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_description: jd }),
      });

      if (!response.ok) throw new Error("Request failed");

      setResult(await response.json());
    } catch (err) {
      setError("Could not get a match result. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="match">
      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        placeholder="Paste the job description here..."
        rows={8}
      />
      <button onClick={handleMatch} disabled={loading}>
        {loading ? "Analyzing..." : "Check Fit"}
      </button>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <div className="score">
            {result.fit_score}/100 <span>{result.verdict}</span>
          </div>

          <h3>Strengths</h3>
          <ul>
            {result.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>

          <h3>Missing skills</h3>
          <ul>
            {result.missing_skills.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>

          <h3>Recommendation</h3>
          <p>{result.recommendation}</p>
        </div>
      )}
    </div>
  );
}

export default JobMatch;