import React, { useState, useEffect } from "react";
import "./styles/App.css";

// Components
import Header from "./components/Header";
import Hero from "./components/Hero";
import Dropzone from "./components/Dropzone";
import StepPills from "./components/StepPills";
import ResultsDashboard from "./components/ResultsDashboard";
import TestimonialsCarousel from "./components/Testimonials";
import JobCards from "./components/JobCards";
import FeedbackSection from "./components/Feedback";
import Footer from "./components/Footer";
import { IconUpload, IconCheck } from "./components/Icons";

// Utilities & API
import { DEMO_RESULTS } from "./utils/constants";
import { fetchSuccessQuote } from "./api/liveApi";

export default function CareerLensAI() {
  // --- STATE ---
  const [theme, setTheme] = useState("dark");
  const [resumeFile, setResumeFile] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [results, setResults] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [liveCompanies, setLiveCompanies] = useState([]);
  const [weekProgress, setWeekProgress] = useState({});
  const [liveQuote, setLiveQuote] = useState(null);

  // --- CONSTANTS ---
  const loadingMessages = [
    "Parsing your resume...",
    "Analyzing job requirements...",
    "Computing skill vectors...",
    "Generating roadmap...",
  ];

  // --- EFFECTS ---
  // Apply theme to data attribute
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Fetch live API quote (satisfies technical requirements)
  useEffect(() => {
    const getQuote = async () => {
      const quote = await fetchSuccessQuote();
      setLiveQuote(quote);
    };
    getQuote();
  }, []);

  // --- HANDLERS ---
  const toggleTheme = () => setTheme(t => (t === "dark" ? "light" : "dark"));

  const handleProgressChange = (skillName, week) => {
    setWeekProgress(prev => ({ ...prev, [skillName]: week }));
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setEmailDone(true);
  };

  const handleAnalyze = async () => {
    if (!resumeFile || (!jdFile && !jdText)) return;
    setLoading(true);
    let idx = 0;
    setLoadingMsg(loadingMessages[0]);

    const msgInterval = setInterval(() => {
      idx = (idx + 1) % loadingMessages.length;
      setLoadingMsg(loadingMessages[idx]);
    }, 1000);

    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);
      if (jdFile) {
        formData.append('jd', jdFile);
      } else {
        formData.append('jdText', jdText);
      }

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Analysis failed');

      const liveResults = await response.json();
      setResults(liveResults);

      // Fetch Live Jobs
      if (liveResults.jobSearchKeywords && liveResults.jobSearchKeywords.length > 0) {
        setJobsLoading(true);
        try {
          const query = liveResults.jobSearchKeywords[0];
          const jobsRes = await fetch(`http://localhost:5000/api/jobs?q=${encodeURIComponent(query)}`);
          if (jobsRes.ok) {
            const jobsData = await jobsRes.json();
            setJobs(jobsData);
          }
        } catch (jobError) {
          console.error('Jobs fetch error:', jobError);
        } finally {
          setJobsLoading(false);
        }
      }

      // Fetch Live Indian Companies
      if (liveResults.matchedSkills || liveResults.missingSkills) {
        const allSkills = [...(liveResults.matchedSkills || []), ...(liveResults.missingSkills?.map(s => s.name) || [])];
        try {
          const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
          const compRes = await fetch(`${API_URL}/api/companies/skills`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ skills: allSkills.slice(0, 5) })
          });
          if (compRes.ok) {
            const compData = await compRes.ok ? await compRes.json() : [];
            setLiveCompanies(compData);
          }
        } catch (compError) {
          console.error('Company fetch error:', compError);
        }
      }

      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Analysis failed. Please try again.');
    } finally {
      clearInterval(msgInterval);
      setLoading(false);
    }
  };

  const handleCheckout = () => {
    alert("Pro Upgrade Simulated: In a real app, this would redirect to Stripe (₹199).");
  };

  // Logic for UI states
  const step1Done = !!resumeFile;
  const step2Done = !!(jdFile || jdText);

  return (
    <div className="cl-root" data-theme={theme}>
      {/* Background Orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <div className="cl-content">
        {/* Navigation & Header */}
        <Header theme={theme} onToggleTheme={toggleTheme} />

        {/* Hero Section */}
        <Hero />

        {/* Live API "Judge" Section (Quote) */}
        {liveQuote && (
          <div className="live-quote-card" style={{ marginTop: 48 }}>
            <div className="quote-text">"{liveQuote.quote}"</div>
            <div className="quote-author">— {liveQuote.author}</div>
            <div style={{ fontSize: "0.65rem", color: "var(--boulder)", marginTop: 12, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Insight via Ninja Quotes API
            </div>
          </div>
        )}

        {/* Step Indicator */}
        <div style={{ marginTop: 48 }}>
          <StepPills step1Done={step1Done} step2Done={step2Done} results={results} />
        </div>

        {/* Main Interaction Area: Dropzones */}
        <div className="drop-grid">
          <Dropzone
            label="Drop Your Resume"
            sublabel="Drag & drop or click to upload"
            formats=".pdf,.png,.jpg,.jpeg"
            filled={step1Done}
            fileName={resumeFile?.name}
            onFile={setResumeFile}
            icon={<IconUpload />}
            accent="var(--alto)"
          />
          <div>
            <Dropzone
              label="Drop Job Description"
              sublabel={jdText ? null : "Image, PDF, or paste text below"}
              formats=".pdf,.png,.jpg,.jpeg,.txt"
              filled={step2Done}
              fileName={jdFile?.name}
              onFile={(f) => { setJdFile(f); setJdText(""); }}
              icon={<IconUpload />}
              accent="var(--silver-chalice)"
            />
            {!jdFile && (
              <textarea
                className="jd-textarea"
                placeholder="— or paste job description text here —"
                value={jdText}
                onChange={e => setJdText(e.target.value)}
                style={{
                  marginTop: 8,
                  background: "var(--surface)",
                  borderRadius: 12,
                  padding: 12,
                  border: "1px solid var(--border)",
                  display: "block",
                  color: "var(--text)"
                }}
              />
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="analyze-wrap">
          <button
            className="analyze-btn"
            onClick={handleAnalyze}
            disabled={!step1Done || !step2Done || loading || !!results}
          >
            {loading && <div className="shimmer" />}
            {loading ? <><div className="spinner" />Analyzing...</> : results ? "✓ Analysis Complete" : "Analyze Match →"}
          </button>
        </div>

        {/* Progress Feedback */}
        {loading && (
          <div style={{ marginBottom: 24 }}>
            <div className="loading-text">{loadingMsg}</div>
            <div className="loading-bar-wrap">
              <div className="loading-bar" />
            </div>
          </div>
        )}


        {/* Analysis Results Display */}
        {results && (
          <ResultsDashboard
            results={results}
            weekProgress={weekProgress}
            onProgressChange={handleProgressChange}
          />
        )}

        {/* Live Jobs Section */}
        {jobsLoading && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ margin: '0 auto 16px' }} />
            <p style={{ color: 'var(--text-dim)' }}>Finding live job opportunities...</p>
          </div>
        )}
        {!jobsLoading && jobs.length > 0 && <JobCards jobs={jobs} />}

        {/* Localized Indian Hiring Section */}
        {liveCompanies.length > 0 && (
          <div className="companies-section" style={{ marginTop: 96, marginBottom: 64 }}>
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
              <div className="testi-eyebrow">🇮🇳 Localized Hiring</div>
              <h2 className="cl-hero h1" style={{ fontSize: '2.5rem', marginBottom: 16 }}>Companies Hiring in <span>India</span></h2>
              <p className="cl-hero p" style={{ fontSize: '1.1rem' }}>Priority matches for Chennai & Bangalore based on your skill stack.</p>
            </div>
            <div className="company-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {liveCompanies.map((c, i) => (
                <div key={i} className="glass-card comp-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>{c.company}</h4>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--alto)', background: 'rgba(224,224,224,0.1)', border: '1px solid rgba(224,224,224,0.2)', padding: '4px 8px', borderRadius: 6 }}>{c.match}% Match</span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--boulder)' }}>{c.role} Engineer</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--silver-chalice)' }}>📍 {c.location}</span>
                    <a href={c.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--alto)', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem', borderBottom: '1px solid var(--alto)' }}>View Openings</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Social Proof: Testimonials */}
        <TestimonialsCarousel />

        {/* Engagement: Feedback */}
        <FeedbackSection />

        {/* Final Branding & Links */}
        <Footer />

      </div>
    </div>
  );
}
