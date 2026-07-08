import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getStudentId, getIsAdmin, removeToken } from "./utils/auth";

function HomePage(){
    const [election, setElection] = useState(null);

    useEffect(() => {
        fetch("http://localhost:8080/api/election/config")
            .then(res => {
                if (res.ok) return res.json();
                return null;
            })
            .then(data => setElection(data))
            .catch(err => console.error(err));
    }, []);

    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        return new Date(dateStr).toLocaleString();
    };

    return(
        <div>
            <div className="headers">
                <div className="logo" style={{ fontWeight: "700", fontSize: "20px", color: "var(--teal-accent)" }}>DigiVote</div>
                <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
                    <Link to = "/dashboard">Dashboard</Link>
                    <Link to = "/voting">Voting</Link>
                    <Link to = "/candidate">Apply as Candidate</Link>
                    <Link to = "/results">Results</Link>
                    {getIsAdmin() && <Link to="/admin">Admin</Link>}
                    <Link to="/">
                        <button onClick={() => { removeToken(); }}> Log Out</button>
                    </Link>
                </div>
            </div>

            <div style={{ padding: "40px", maxWidth: "900px", margin: "0 auto", animation: "fadeIn 0.6s ease-out" }}>
                <h1 style={{ fontSize: "36px", marginBottom: "10px", background: "linear-gradient(135deg, #fff, var(--text-muted))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    Voter Dashboard
                </h1>
                <p style={{ color: "var(--text-muted)", fontSize: "18px", marginBottom: "40px" }}>
                    Welcome back! Your Student ID: <strong style={{ color: "var(--teal-accent)" }}>{getStudentId()?.toUpperCase()}</strong>
                </p>

                {/* Election Schedule Status Card */}
                <div style={{ 
                    background: "var(--glass-bg)", 
                    border: "1px solid var(--glass-border)", 
                    borderRadius: "16px", 
                    padding: "30px", 
                    boxShadow: "0 8px 32px var(--glass-shadow)",
                    marginBottom: "40px"
                }}>
                    <h2 style={{ marginTop: 0, fontSize: "22px", borderBottom: "1px solid var(--glass-border)", paddingBottom: "10px" }}>
                        Election Schedule Status
                    </h2>
                    {election ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "20px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "var(--text-muted)" }}>Status:</span>
                                <span style={{ 
                                    fontWeight: "bold", 
                                    padding: "4px 12px", 
                                    borderRadius: "12px",
                                    fontSize: "14px",
                                    background: election.status === "ACTIVE" ? "rgba(6, 182, 212, 0.2)" : election.status === "CLOSED" ? "rgba(244, 63, 94, 0.2)" : "rgba(255, 255, 255, 0.1)",
                                    color: election.status === "ACTIVE" ? "var(--teal-accent)" : election.status === "CLOSED" ? "var(--red-accent)" : "white"
                                }}>
                                    {election.status}
                                </span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "var(--text-muted)" }}>Voting Opens:</span>
                                <span style={{ fontWeight: "500" }}>{formatDate(election.start_time)}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "var(--text-muted)" }}>Voting Closes:</span>
                                <span style={{ fontWeight: "500" }}>{formatDate(election.end_time)}</span>
                            </div>
                        </div>
                    ) : (
                        <p style={{ color: "var(--text-muted)" }}>No active election schedule configured by admin yet.</p>
                    )}
                </div>

                {/* Dashboard Action Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
                    <Link to="/voting" style={{ textDecoration: "none", color: "inherit" }}>
                        <div style={{ 
                            background: "var(--glass-bg)", 
                            border: "1px solid var(--glass-border)", 
                            borderRadius: "12px", 
                            padding: "24px",
                            boxShadow: "0 4px 20px var(--glass-shadow)",
                            transition: "all 0.3s ease",
                            cursor: "pointer",
                            textAlign: "center"
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "var(--teal-accent)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "var(--glass-border)"; }}
                        >
                            <h3 style={{ margin: "0 0 10px 0", color: "var(--teal-accent)" }}>Cast Vote</h3>
                            <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px" }}>View candidates and cast your vote securely.</p>
                        </div>
                    </Link>

                    <Link to="/candidate" style={{ textDecoration: "none", color: "inherit" }}>
                        <div style={{ 
                            background: "var(--glass-bg)", 
                            border: "1px solid var(--glass-border)", 
                            borderRadius: "12px", 
                            padding: "24px",
                            boxShadow: "0 4px 20px var(--glass-shadow)",
                            transition: "all 0.3s ease",
                            cursor: "pointer",
                            textAlign: "center"
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "var(--indigo-primary)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "var(--glass-border)"; }}
                        >
                            <h3 style={{ margin: "0 0 10px 0", color: "var(--indigo-primary)" }}>Apply as Candidate</h3>
                            <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px" }}>Register yourself to run for an open position.</p>
                        </div>
                    </Link>

                    <Link to="/results" style={{ textDecoration: "none", color: "inherit" }}>
                        <div style={{ 
                            background: "var(--glass-bg)", 
                            border: "1px solid var(--glass-border)", 
                            borderRadius: "12px", 
                            padding: "24px",
                            boxShadow: "0 4px 20px var(--glass-shadow)",
                            transition: "all 0.3s ease",
                            cursor: "pointer",
                            textAlign: "center"
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "var(--teal-accent)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "var(--glass-border)"; }}
                        >
                            <h3 style={{ margin: "0 0 10px 0", color: "var(--teal-accent)" }}>Election Results</h3>
                            <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px" }}>Monitor live status or review the finalized results.</p>
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default HomePage