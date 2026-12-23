import { useState } from "react";
import {
  BookOpen,
  GraduationCap,
  MessageSquare,
  History,
  Settings,
  Send,
  Sparkles,
  Code,
  Brain,
  Lightbulb,
  Menu,
  X,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import "./App.css";

function App() {
  const [question, setQuestion] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [menuOpen, setMenuOpen] = useState(false);

  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const suggestions = [
    {
      icon: <Code />,
      title: "Explain JavaScript",
      description: "Learn JavaScript fundamentals",
    },
    {
      icon: <Brain />,
      title: "What is AI?",
      description: "Understand artificial intelligence",
    },
    {
      icon: <Lightbulb />,
      title: "Explain React Hooks",
      description: "Learn React with examples",
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      alert("Please enter your question.");
      return;
    }

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/ai/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          difficulty,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to generate AI response.");
      }

      setAnswer(result.data.answer);
    } catch (err) {
      console.error("AI Error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="logo">
          <div className="logo-icon">
            <GraduationCap size={25} />
          </div>
          <h2>LearnAI</h2>

          <button className="close-menu" onClick={() => setMenuOpen(false)}>
            <X />
          </button>
        </div>

        <button
          className="new-chat"
          onClick={() => {
            setQuestion("");
            setAnswer("");
            setError("");
          }}
        >
          <MessageSquare size={18} />
          New Learning Session
        </button>

        <div className="sidebar-section">
          <p className="section-label">MENU</p>

          <div className="sidebar-link active">
            <BookOpen size={19} />
            <span>AI Tutor</span>
          </div>

          <div className="sidebar-link">
            <History size={19} />
            <span>Learning History</span>
          </div>

          <div className="sidebar-link">
            <Settings size={19} />
            <span>Settings</span>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <h4>Student</h4>
              <p>Learning Account</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu />
          </button>

          <div className="topbar-title">
            <span>AI Learning Assistant</span>
          </div>

          <div className="status">
            <span className="status-dot"></span>
            AI Tutor
          </div>
        </header>

        <section className="content-wrapper">
          <div className="welcome-section">
            <div className="sparkle-icon">
              <Sparkles size={30} />
            </div>

            <h1>
              Learn Something
              <span> New Today.</span>
            </h1>

            <p>
              Your personal AI learning companion. Ask questions, understand
              concepts and improve your knowledge.
            </p>
          </div>

          <div className="suggestions-section">
            <h3>What would you like to learn?</h3>

            <div className="suggestion-grid">
              {suggestions.map((item, index) => (
                <button
                  className="suggestion-card"
                  key={index}
                  onClick={() => setQuestion(item.title)}
                >
                  <div className="suggestion-icon">{item.icon}</div>

                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="question-section">
            <form onSubmit={handleSubmit}>
              <label>Ask your learning question</label>

              <textarea
                placeholder="Example: Explain React Hooks with practical examples..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows="4"
              />

              <div className="input-footer">
                <div className="difficulty-wrapper">
                  <label htmlFor="difficulty">Difficulty:</label>

                  <select
                    id="difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>

                <button type="submit" className="ask-button" disabled={loading}>
                  {loading ? "Generating..." : "Ask AI"}
                  <Send size={17} />
                </button>
              </div>
            </form>
          </div>

          {loading && (
            <div className="answer-section">
              <p>✨ LearnAI is preparing your answer...</p>
            </div>
          )}

          {error && (
            <div className="answer-section">
              <h3>Something went wrong</h3>
              <p>{error}</p>
            </div>
          )}

          {answer && (
            <div className="answer-section">
              <h3>
                <Sparkles size={20} />
                LearnAI Response
              </h3>

              <div className="answer-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {answer}
                </ReactMarkdown>
              </div>
            </div>
          )}

          <div className="footer-note">
            <Sparkles size={14} />
            Powered by Artificial Intelligence
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
