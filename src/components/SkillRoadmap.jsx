import React, { useState, useEffect } from "react";
import { IconChevron, IconBook, IconBuilding, IconShare } from "./Icons";

export function SkillRoadmapCard({ skill, weekProgress, onProgressChange }) {
    const [open, setOpen] = useState(false);
    const [liveCourses, setLiveCourses] = useState([]);
    const [naukriJobs, setNaukriJobs] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch Live Content when expanded
    useEffect(() => {
        if (open && liveCourses.length === 0 && naukriJobs.length === 0) {
            const fetchLiveContent = async () => {
                setLoading(true);
                try {
                    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                    // Fetch Courses
                    const courseRes = await fetch(`${API_URL}/api/courses/${encodeURIComponent(skill.name)}`);
                    if (courseRes.ok) {
                        const courseData = await courseRes.json();
                        setLiveCourses(courseData.courses || []);
                    }

                    // Fetch Naukri Jobs
                    const jobRes = await fetch(`${API_URL}/api/naukri-jobs?skill=${encodeURIComponent(skill.name)}`);
                    if (jobRes.ok) {
                        const jobData = await jobRes.json();
                        setNaukriJobs(jobData.topJobs || []);
                    }
                } catch (err) {
                    console.error("Failed to fetch live content", err);
                } finally {
                    setLoading(false);
                }
            };
            fetchLiveContent();
        }
    }, [open, skill.name, liveCourses.length, naukriJobs.length]);

    const readyColor = skill.readyPct >= 85 ? "var(--alto)" : skill.readyPct >= 75 ? "var(--silver-chalice)" : "var(--yellow)";

    return (
        <div className="roadmap-card">
            <button className="roadmap-header" onClick={() => setOpen(!open)}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div className="roadmap-dot" style={{ background: skill.color, boxShadow: `0 0 8px ${skill.color}` }} />
                    <div>
                        <div className="roadmap-name">{skill.name}</div>
                        <div className="roadmap-meta">{skill.timeWeeks}w · {skill.hoursPerWeek}h/week · {skill.level}</div>
                    </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="ready-badge" style={{ background: `${readyColor}18`, color: readyColor, border: `1px solid ${readyColor}40` }}>
                        {skill.readyPct}% ready
                    </div>
                    <IconChevron open={open} />
                </div>
            </button>

            {open && (
                <div className="roadmap-body" style={{ animation: "slideDown 0.3s ease-out" }}>
                    {/* Progress Tracker */}
                    <div className="roadmap-progress" style={{ marginBottom: 24 }}>
                        <div className="progress-label">
                            <span>Progress</span>
                            <span>{weekProgress}/{skill.timeWeeks} weeks</span>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${(weekProgress / skill.timeWeeks) * 100}%`, background: skill.color, boxShadow: `0 0 10px ${skill.color}60` }} />
                        </div>
                        <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
                            {Array.from({ length: skill.timeWeeks }).map((_, i) => (
                                <button key={i} onClick={() => onProgressChange(skill.name, i + 1)}
                                    style={{
                                        width: 32, height: 32, borderRadius: 8, border: "1px solid var(--border)",
                                        background: i < weekProgress ? `${skill.color}30` : "var(--surface)",
                                        color: i < weekProgress ? skill.color : "var(--muted)",
                                        cursor: "pointer", fontSize: "0.72rem", fontWeight: 700,
                                        borderColor: i < weekProgress ? skill.color : "var(--border)",
                                        transition: "all 0.2s",
                                    }}>
                                    W{i + 1}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div style={{ textAlign: 'center', padding: '20px 0' }}>
                            <div className="spinner" style={{ margin: '0 auto 10px', width: 24, height: 24 }} />
                            <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Fetching live courses & jobs...</p>
                        </div>
                    )}

                    {!loading && (
                        <>
                            {/* TOP 3 FREE COURSES */}
                            <div className="card-title" style={{ fontSize: "0.95rem", display: "flex", alignItems: "center", gap: 8, color: 'var(--alto)' }}>
                                <IconBook /> TOP 3 FREE COURSES
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
                                {(liveCourses.length > 0 ? liveCourses : skill.courses).slice(0, 3).map((c, i) => (
                                    <div className="course-item" key={i} style={{ padding: '12px', background: 'rgba(74, 74, 74, 0.4)', borderRadius: 12, border: '1px solid var(--border)' }}>
                                        <div style={{ flex: 1 }}>
                                            <div className="course-name" style={{ fontSize: '0.92rem', color: 'var(--alto)' }}>{c.title}</div>
                                            <div style={{ fontSize: "0.78rem", color: "var(--boulder)" }}>{c.platform} · {c.duration || (c.hours + 'h')} FREE</div>
                                        </div>
                                        <a className="course-link" href={c.url} target="_blank" rel="noopener noreferrer"
                                            style={{ background: 'linear-gradient(to right, var(--black), var(--tundora))', color: 'var(--alto)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none' }}>
                                            ENROLL
                                        </a>
                                    </div>
                                ))}
                            </div>

                            {/* TOP 3 JOBS (LIVE Naukri) */}
                            <div className="card-title" style={{ fontSize: "0.95rem", display: "flex", alignItems: "center", gap: 8, color: 'var(--silver-chalice)' }}>
                                <IconBuilding /> TOP 3 JOBS (LIVE Naukri)
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
                                {naukriJobs.length > 0 ? naukriJobs.map((j, i) => (
                                    <div className="course-item" key={i} style={{ padding: '12px', borderLeft: '3px solid var(--silver-chalice)', background: 'rgba(74, 74, 74, 0.4)', borderRadius: '0 12px 12px 0', border: '1px solid var(--border)', borderLeftWidth: '3px' }}>
                                        <div style={{ flex: 1 }}>
                                            <div className="course-name" style={{ fontSize: '0.92rem', color: 'var(--alto)' }}>{j.title}</div>
                                            <div style={{ fontSize: "0.78rem", color: "var(--boulder)" }}>{j.company} · {j.location} · {j.postedDaysAgo}d ago</div>
                                        </div>
                                        <a className="course-link" href={j.naukriUrl} target="_blank" rel="noopener noreferrer"
                                            style={{ background: 'linear-gradient(to right, var(--black), var(--tundora))', color: 'var(--alto)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none' }}>
                                            APPLY
                                        </a>
                                    </div>
                                )) : (
                                    <p style={{ fontSize: '0.85rem', color: 'var(--boulder)', textAlign: 'center' }}>Hiring intel for {skill.name} arriving soon...</p>
                                )}
                            </div>
                        </>
                    )}

                    <button className="share-btn" onClick={() => {
                        const msg = encodeURIComponent(`I'm closing my ${skill.name} skill gap in ${skill.timeWeeks} weeks using Career Lens AI! 🚀`);
                        window.open(`https://wa.me/?text=${msg}`, "_blank");
                    }}>
                        <IconShare /> Share on WhatsApp
                    </button>
                </div>
            )}
        </div>
    );
}
