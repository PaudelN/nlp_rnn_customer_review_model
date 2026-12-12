import { useState } from "react";
import "./App.css";

type Result = {
  rating: number;
  confidence: number;
  probabilities: Record<string, number>;
};

function sentimentLabel(rating: number) {
  if (rating <= 2) return "Negative 😞";
  if (rating === 3) return "Neutral 😐";
  return "Positive 😊";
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

  return (
    <div className="app">
      <h1>Review Rating Predictor</h1>

      <textarea
        rows={6}
        placeholder="Type or paste a customer review..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button onClick={handlePredict} disabled={loading}>
        {loading ? "Predicting..." : "Predict Rating"}
      </button>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <div className="stars">
            {"★".repeat(result.rating)}
            {"☆".repeat(5 - result.rating)}
          </div>
          <p>
            {result.rating} / 5 · {sentimentLabel(result.rating)}
          </p>
          <p className="small">
            Confidence: {Math.round(result.confidence * 100)}%
          </p>
          {result.confidence < 0.4 && (
            <p className="small">Model is not very sure about this one.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;