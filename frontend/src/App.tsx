import { useState } from "react";
import "./App.css";

type Result = {
  rating: number;
  confidence: number;
  probabilities: Record<string, number>;
};

function sentiment(rating: number) {
  if (rating <= 2) return { label: "Negative 😞", tone: "negative" };
  if (rating === 3) return { label: "Neutral 😐", tone: "neutral" };
  return { label: "Positive 😊", tone: "positive" };
}

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePredict = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("Server error");
      setResult(await res.json());
    } catch {
      setError("Could not reach the backend. Is it running?");
    }
    setLoading(false);
  };

  const s = result ? sentiment(result.rating) : null;

  return (
    <div className="page">
      <div className="window">
        <div className="window-bar">
          <span />
          <span />
          <span />
        </div>

        <div className="window-body">
          <h1>AI Review Analyzer</h1>
          <p className="subtitle">Predict star ratings from customer reviews</p>

          <label htmlFor="review">Customer Review</label>
          <textarea
            id="review"
            rows={5}
            placeholder="Type or paste a customer review..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <button onClick={handlePredict} disabled={loading}>
            {loading ? "Predicting..." : "Predict Rating"}
          </button>

          {error && <p className="error">{error}</p>}

          {result && s && (
            <div className="result">
              <div className="result-head">
                <h2>Predicted Star Rating</h2>
                <span className={`pill ${s.tone}`}>{s.label}</span>
              </div>

              <div className="stars-row">
                <div className="stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={n <= result.rating ? "on" : "off"}>
                      ★
                    </span>
                  ))}
                </div>
                <span className="score">{result.rating} / 5</span>
              </div>

              <div className="confidence">
                <div className="badge">{Math.round(result.confidence * 100)}%</div>
                <span>Confidence</span>
              </div>

              {result.confidence < 0.4 && (
                <p className="note">Model is not very sure about this one.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;