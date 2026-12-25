import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import html2pdf from "html2pdf.js";

import "highlight.js/styles/github-dark.css";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/api/blog/generate/";

function App() {
  const [topic, setTopic] = useState("");
  const [blog, setBlog] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const pdfRef = useRef(null);

  const [activeAgent, setActiveAgent] = useState(0);

  const agents = ["Researcher", "Analyst", "Writer", "Editor"];

  useEffect(() => {
    if (!loading) return;

    const timer = setInterval(() => {
      setActiveAgent((current) => Math.min(current + 1, 3));
    }, 5000);

    return () => clearInterval(timer);
  }, [loading]);

  // Generate blog
  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!topic.trim()) {
      setError("Please enter a topic.");
      return;
    }

    setLoading(true);
    setError("");
    setBlog("");
    setShowResult(false);
    setCopied(false);
    setActiveAgent(0);
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: topic.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Failed to generate blog."
        );
      }

      if (!data.blog) {
        throw new Error("No blog content was returned.");
      }

      setBlog(data.blog);
      setShowResult(true);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Copy blog as Markdown
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(blog);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Unable to copy the blog.");
    }
  };

  // Generate and download PDF
  const handleSavePdf = async () => {
    if (!pdfRef.current || saving) return;

    setSaving(true);
    setError("");

    try {
      const fileName = topic
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60);

      const options = {
        margin: [14, 14, 16, 14],

        filename: `${fileName || "blog"}-blogcraft.pdf`,

        image: {
          type: "jpeg",
          quality: 0.98,
        },

        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
          windowWidth: 794,
        },

        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
        },

        pagebreak: {
          mode: ["css", "legacy"],
          avoid: ["pre", "blockquote", "tr", "img"],
        },
      };

      await html2pdf()
        .set(options)
        .from(pdfRef.current)
        .save();

    } catch (err) {
      console.error("PDF generation error:", err);
      setError("Unable to generate PDF. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Start a new blog
  const handleNewBlog = () => {
    setShowResult(false);
    setBlog("");
    setTopic("");
    setError("");
    setCopied(false);
  };

  return (
    <div className="app">

      {/* NAVBAR */}

      <nav className="navbar">
        <div className="nav-container">

          <div className="brand">
            <div className="brand-icon">✦</div>
            <span>BlogCraft</span>
            <span className="brand-ai">AI</span>
          </div>

          <div className="nav-right">
            <span className="status-dot"></span>
            AI Powered
          </div>

        </div>
      </nav>

      {/* MAIN CONTENT */}

      <main className="main-container">

        <section className="hero-section">

          <div className="hero-badge">
            ✧ AI POWERED BLOG GENERATOR
          </div>

          <h1>
            Turn Your Ideas Into
            <br />
            <span className="gradient-text">
              Amazing Blogs
            </span>
          </h1>

          <p className="hero-description">
            Transform any topic into a well-researched,
            insightful and beautifully written blog using
            the power of AI agents.
          </p>

          {/* GENERATOR FORM */}

          <form
            className="generator-card"
            onSubmit={handleGenerate}
          >

            <label htmlFor="topic">
              What would you like to write about?
            </label>

            <textarea
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Retrieval-Augmented Generation, Artificial Intelligence, Python..."
              rows={3}
              disabled={loading}
            />

            <div className="generator-footer">

              <span className="input-hint">
                ✨ Enter any topic to get started
              </span>

              <button
                type="submit"
                className="generate-btn"
                disabled={loading || !topic.trim()}
              >
                {loading ? (
                  <>
                    <span className="button-spinner"></span>
                    Generating...
                  </>
                ) : (
                  <>
                    Generate Blog <span>→</span>
                  </>
                )}
              </button>

            </div>

          </form>

          {error && (
            <div className="error-message">
              ⚠ {error}
            </div>
          )}

        </section>

      </main>

      {/* FOOTER */}

      <footer className="footer">
        Made with <span>♥</span> using AI Agents
      </footer>

      {/* PROCESSING OVERLAY */}

      {loading && (
        <div className="loading-overlay">

          <div className="loading-card">

            <div className="main-spinner"></div>

            <h2>Creating Your Blog</h2>

            <p>
              Our AI agents are working together to
              create high-quality content for you.
            </p>

            <div className="agent-progress">
              {agents.map((agent, index) => (
                <div className="agent-step" key={agent}>
                  <div
                    className={`agent-node ${
                      index < activeAgent
                        ? "completed"
                        : index === activeAgent
                        ? "active"
                        : "pending"
                    }`}
                  >
                    {index < activeAgent ? (
                      "✓"
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>

                  {index < agents.length - 1 && (
                    <div
                      className={`agent-connector ${
                        index < activeAgent ? "filled" : ""
                      }`}
                    />
                  )}

                  <div
                    className={`agent-name ${
                      index === activeAgent ? "current" : ""
                    }`}
                  >
                    {agent}
                  </div>
                </div>
              ))}
            </div>

            <div className="loading-note">
              Please wait while your blog is being generated...
            </div>

          </div>

        </div>
      )}

      {/* GENERATED BLOG RESULT OVERLAY */}

      {showResult && blog && (
        <div
          className="result-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowResult(false);
            }
          }}
        >

          <div className="result-modal">

            {/* RESULT HEADER */}

            <div className="result-modal-header">

              <div>
                <div className="result-label">
                  <span className="result-dot"></span>
                  GENERATED ARTICLE
                </div>

                <h2>Your Blog is Ready!</h2>

                <p>
                  Your AI-generated article is ready to read.
                </p>
              </div>

              <div className="result-actions">

                <button
                  className="copy-btn"
                  onClick={handleCopy}
                >
                  {copied ? "✓ Copied!" : "▣ Copy"}
                </button>

                <button
                  className="save-btn"
                  onClick={handleSavePdf}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="button-spinner"></span>
                      Creating PDF...
                    </>
                  ) : (
                    <>
                      <span>↓</span>
                      Save as PDF
                    </>
                  )}
                </button>

              </div>

            </div>

            {/* BLOG PREVIEW */}

            <div className="result-scroll-area">

              <div className="pdf-document" ref={pdfRef}>

                <div className="pdf-heading">
                  <div className="pdf-brand">
                    <span>✦</span> BlogCraft AI
                  </div>

                  <div className="pdf-topic">
                    {topic}
                  </div>

                  <div className="pdf-divider"></div>
                </div>

                <article className="blog-content">

                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                  >
                    {blog}
                  </ReactMarkdown>

                </article>

                <div className="pdf-footer">
                  <span>Generated with BlogCraft AI</span>
                </div>

              </div>

            </div>

            <div className="result-modal-footer">
              <span>
                ✦ Your article is ready to copy or download.
              </span>

              <button
                className="new-blog-btn"
                onClick={handleNewBlog}
              >
                + Create New Blog
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default App;
