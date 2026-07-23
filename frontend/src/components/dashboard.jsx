import { useState, useEffect } from "react";
import { ShieldCheck, AlertTriangle, Search, History, Trash2 } from "lucide-react";
import logo from "../assets/logo.png";

function Dashboard() {

  const [message, setMessage] = useState("");
  const [result, setResult] = useState("");
  const [risk, setRisk] = useState("");
  const [score, setScore] = useState("");
  const [category, setCategory] = useState("");
  const [confidence, setConfidence] = useState("");
  const [aiExplanation, setAiExplanation] = useState("");
  const [inputType, setInputType] = useState("");

  const [history, setHistory] = useState([]);

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem("threatHistory")) || [];
    setHistory(savedHistory);
  }, []);

  const scanThreat = async () => {
    try {
// Detect Input Type

if (
    message.startsWith("http://") ||
    message.startsWith("https://") ||
    message.startsWith("www.")
) {
    setInputType("🌐 Website URL");
}
else if (
    message.includes("@") &&
    message.includes(".")
) {
    setInputType("📧 Email");
}
else {
    setInputType("💬 Message");
}
      // Scam Detection API
      const response = await fetch("https://cyberguard-ai-backend-dfzx.onrender.com/check-scam", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: message,
        }),
      });

      const data = await response.json();

      setResult(data.result);
      setScore(data.score + "%");
      setCategory(data.category);
      setConfidence(data.confidence + "%");

      if (data.score === 0) {
        setRisk("🟢 Low Risk");
      } else if (data.score < 60) {
        setRisk("🟡 Medium Risk");
      } else {
        setRisk("🔴 High Risk");
      }

      // AI Explanation API
      const aiResponse = await fetch("https://cyberguard-ai-backend-dfzx.onrender.com/ai-explain", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: message,
        }),
      });

      const aiData = await aiResponse.json();

      setAiExplanation(aiData.explanation);

      // Save History
      const newScan = {
        message: message,
        result: data.result,
        category: data.category,
        risk: data.score + "%",
        explanation: aiData.explanation,
        time: new Date().toLocaleString(),
      };

      const updatedHistory = [newScan, ...history];

      setHistory(updatedHistory);

      localStorage.setItem(
        "threatHistory",
        JSON.stringify(updatedHistory)
      );

    } catch (error) {
      console.log(error);
      alert("Unable to connect to the server.");
    }
  };

  const clearHistory = () => {
    localStorage.removeItem("threatHistory");
    setHistory([]);
  };

  return (
    <div className="dashboard">

      <div className="header">

  <img
    src={logo}
    alt="CyberGuard AI Logo"
    className="logo"
  />

  <div>
    <h1>CyberGuard AI</h1>

    <p className="tagline">
      Detect • Analyze • Protect
    </p>
  </div>

</div>

      <h2>AI Based Cyber Threat Detection System</h2>

      <div className="scanner-box">

        <textarea
          placeholder="Enter suspicious message, URL or Email..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

    <button className="scan-btn" onClick={scanThreat}>

    
          <Search size={20} />
          Scan Threat
        </button>

      </div>

      <div className="result-box">

        <AlertTriangle size={35} />

        <h3>Threat Result</h3>

        <p>{result}</p>

        <h3>Category: {category}</h3>
<h3>Input Type: {inputType}</h3>
        <h2>{risk}</h2>

        <h3>Risk Score: {score}</h3>
        <div className="risk-meter">
  <div
    className="risk-fill"
    style={{ width: score }}
  ></div>
</div>

<h3>AI Confidence: {confidence}</h3>

<hr />

<h3>🤖 AI Explanation</h3>

        <p>{aiExplanation}</p>

      </div>

      <div className="history-box">

        <h2>
          <History size={24} /> Threat History
        </h2>

        <button onClick={clearHistory}>
          <Trash2 size={18} /> Clear History
        </button>

        {history.length === 0 ? (
          <p>No scan history available.</p>
        ) : (
          history.map((item, index) => (

<div
  key={index}
  className={
    item.result === "Scam Detected"
      ? "history-card danger"
      : "history-card safe"
  }
>

<h3>{item.result}</h3>

<p><strong>📂 Category:</strong> {item.category}</p>

<p><strong>📊 Risk Score:</strong> {item.risk}</p>

<p><strong>💬 Message:</strong></p>

<p className="history-message">
{item.message}
</p>

<p><strong>🤖 AI Analysis:</strong></p>

<p className="history-ai">
{item.explanation}
</p>

<p className="history-time">
🕒 {item.time}
</p>

</div>

))
        )}

      </div>

      <div className="tips-box">

        <h3>Security Tips</h3>

        <ul>
          <li>Never share OTP or passwords</li>
          <li>Do not open unknown links</li>
          <li>Verify emails before clicking</li>
          <li>Use strong passwords</li>
          <li>Enable Two-Factor Authentication</li>
          <li>Keep your software updated</li>
        </ul>

      </div>

    </div>
  );
}

export default Dashboard;