import React from "react";
import { IconCheck, IconX } from "./Icons";
import { SkillRoadmapCard } from "./SkillRoadmap";

export default function ResultsDashboard({ results, weekProgress, onProgressChange }) {
    return (
        <div className="results-section" id="results">
            <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
                <div className="glass-card">
                    <div className="score-ring-wrap">
                        <div className="score-ring">
                            <svg width="140" height="140" viewBox="0 0 140 140">
                                <circle className="score-ring-bg" cx="70" cy="70" r="56" />
                                <circle className="score-ring-fill" cx="70" cy="70" r="56"
                                    style={{ strokeDashoffset: 402.12 * (1 - results.score / 100) }}
                                />
                            </svg>
                            <div className="score-center">
                                <div className="score-pct">{results.score}%</div>
                                <div className="score-lbl">MATCH</div>
                            </div>
                        </div>
                        <div className="score-tag">Strong Candidate</div>
                        <p style={{ fontSize: "0.8rem", color: "var(--muted)", textAlign: "center", lineHeight: 1.5 }}>
                            You match {results.matchedSkills.length} of {results.matchedSkills.length + results.missingSkills.length} key skills
                        </p>
                    </div>
                </div>

                <div className="glass-card" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <div>
                        <div className="card-title" style={{ color: "var(--alto)" }}>✓ Matched Skills</div>
                        <div className="skill-list">
                            {results.matchedSkills.map(s => (
                                <div className="skill-chip matched" key={s}><IconCheck />{s}</div>
                            ))}
                        </div>
                    </div>
                    <div>
                        <div className="card-title" style={{ color: "var(--yellow)" }}>✕ Skill Gaps</div>
                        <div className="skill-list">
                            {results.missingSkills.map(s => (
                                <div className="skill-chip missing" key={s.name}><IconX />{s.name}</div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="glass-card roles-card" style={{ marginBottom: 48 }}>
                <div className="card-title">🎯 Top Roles You Should Target</div>
                <div className="role-list">
                    {results.topRoles.map(r => (
                        <div className="role-item" key={r.title}>
                            <div className="role-info">
                                <div className="role-name">{r.title}</div>
                                <div className="role-co">{r.companies.join(", ")}</div>
                            </div>
                            <div className="role-match">{r.match}%</div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ marginBottom: 48 }}>
                <div className="roadmap-title">
                    🗺️ Your Personalized Roadmap
                    <span style={{ fontFamily: "DM Sans", fontWeight: 400, fontSize: "0.85rem", color: "var(--muted)", marginLeft: 10 }}>
                        Click any skill to expand
                    </span>
                </div>
                {results.missingSkills.map(skill => (
                    <SkillRoadmapCard
                        key={skill.name}
                        skill={skill}
                        weekProgress={weekProgress[skill.name] || 0}
                        onProgressChange={onProgressChange}
                    />
                ))}
            </div>
        </div>
    );
}
