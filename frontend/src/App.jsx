
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:8000";

function App() {
  const [crop, setCrop] = useState("Paddy");
  const [language, setLanguage] = useState("English");
  const [question, setQuestion] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm your AI Pest Information Assistant. 🌱\n\nI can help you learn about common crop pests, their symptoms and preventive measures. What would you like to know today?"
    }
  ]);

  // Create and clean up image preview URLs
  useEffect(() => {
    if (!image) {
      setImagePreview(null);
      return;
    }

    const url = URL.createObjectURL(image);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  // Send question to FastAPI and Gemini
  const sendMessage = async (customQuestion) => {
    const messageText = (customQuestion ?? question).trim();

    if (!messageText || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: messageText }
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: messageText,
          crop: crop,
          language: language
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to generate an answer."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer
        }
      ]);

    } catch (error) {
      console.error("Chat API error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Sorry, I couldn't generate an answer. ${error.message}\n\nPlease check that the backend is running and try again.`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleImage = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please select an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setImage(file);
  };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">🌿</div>
          <div>
            <h2>PestCare AI</h2>
            <span>AGRICULTURE ASSISTANT</span>
          </div>
        </div>

        <div className="nav-label">MENU</div>

        <div className="nav-item active">
          💬 &nbsp; AI Assistant
        </div>

        <div className="nav-item">
          🌱 &nbsp; Crop Information
        </div>

        <div className="nav-item">
          🐛 &nbsp; Pest Library
        </div>

        <div className="nav-item">
          👨‍🌾 &nbsp; Find an Expert
        </div>

        <div className="sidebar-bottom">
          <div className="expert-card">
            <span>👨‍🌾</span>
            <h3>Need expert help?</h3>
            <p>
              Get your pest concerns confirmed by an
              agricultural expert.
            </p>
            <a href="#expert">Find an expert →</a>
          </div>

          <p className="sidebar-footer">
            AI Pest Information Assistant
            <br />
            Educational support for farmers
          </p>
        </div>

      </aside>

      {/* Main content */}
      <main className="main">

        <header className="topbar">
          <div>
            <h3>AI Pest Information Assistant</h3>
            <p>Your digital agricultural knowledge companion</p>
          </div>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option>English</option>
            <option>Kannada</option>
          </select>
        </header>

        <section className="content">

          {/* Welcome section */}
          <div className="welcome">
            <span className="eyebrow">
              SMART AGRICULTURE SUPPORT
            </span>

            <h1>
              Healthy crops start with
              <span> better knowledge.</span>
            </h1>

            <p>
              Understand crop pests, recognize symptoms
              and learn about prevention with AI-powered
              educational assistance.
            </p>
          </div>

          {/* Crop selector */}
          <div className="crop-selector">
            <div>
              <strong>🌾 Select your crop</strong>
              <p>Choose the crop you need help with.</p>
            </div>

            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
            >
              <option>Paddy</option>
              <option>Arecanut</option>
              <option>Coconut</option>
              <option>Tomato</option>
              <option>Maize</option>
            </select>
          </div>

          {/* Chat card */}
          <div className="chat-card">

            <div className="chat-header">

              <div className="bot-avatar">🌿</div>

              <div>
                <h3>PestCare Assistant</h3>
                <span>
                  <i className="online-dot"></i>
                  {loading ? "Generating response..." : "Educational assistant"}
                </span>
              </div>

              <span className="ai-tag">AI ASSISTANT</span>

            </div>

            {/* Chat messages */}
            <div className="messages">

              {messages.map((msg, index) => (

                <div
                  className={`message ${msg.role}`}
                  key={index}
                >

                  {msg.role === "assistant" && (
                    <div className="small-avatar">🌿</div>
                  )}

                  <div
                    className="message-bubble"
                    style={{ whiteSpace: "pre-wrap" }}
                  >
                    {msg.text}
                  </div>

                </div>

              ))}

              {/* Loading indicator */}
              {loading && (
                <div className="message assistant">
                  <div className="small-avatar">🌿</div>

                  <div className="message-bubble">
                    <span>🌱 Analyzing your question...</span>
                  </div>
                </div>
              )}

            </div>

            {/* Image preview */}
            {imagePreview && (
              <div className="image-preview">

                <img
                  src={imagePreview}
                  alt="Uploaded crop"
                />

                <button onClick={() => setImage(null)}>
                  Remove image
                </button>

                <p>
                  Image preview only. Image analysis is
                  not connected yet.
                </p>

              </div>
            )}

            {/* Chat input */}
            <div className="chat-input">

              <label
                className="upload-button"
                title="Upload crop image"
              >
                📷

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  hidden
                />
              </label>

              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
                placeholder={`Ask about ${crop.toLowerCase()} pests...`}
                disabled={loading}
              />

              <button
                className="send-button"
                onClick={() => sendMessage()}
                disabled={loading || !question.trim()}
              >
                {loading ? "Thinking..." : "Send ↑"}
              </button>

            </div>

            <p className="input-note">
              Educational information only. Confirm pest
              identification and treatment decisions with
              an agricultural expert.
            </p>

          </div>

          {/* Suggested questions */}
          <div className="quick-section">

            <h3>Explore common questions</h3>

            <div className="quick-grid">

              {[
                "What are common pests?",
                "How can I identify leaf damage?",
                "How can I prevent crop pests?"
              ].map((item) => (

                <button
                  key={item}
                  disabled={loading}
                  onClick={() => sendMessage(item)}
                >
                  {item}
                  <span>↗</span>
                </button>

              ))}

            </div>

          </div>

          {/* Expert guidance */}
          <div className="expert-section" id="expert">

            <div>
              <span>EXPERT GUIDANCE</span>

              <h3>Not sure about the pest?</h3>

              <p>
                Connect with an agricultural expert for
                confirmation and treatment guidance.
              </p>

              <a
                href="https://kvk.icar.gov.in/"
                target="_blank"
                rel="noreferrer"
              >
                Find agricultural experts →
              </a>
            </div>

            <div className="expert-icon">👨‍🌾</div>

          </div>

          <footer>
            PestCare AI · Supporting informed farming decisions
          </footer>

        </section>

      </main>

    </div>
  );
}

export default App;
