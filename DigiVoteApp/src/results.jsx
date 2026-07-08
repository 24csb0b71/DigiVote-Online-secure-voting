import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getIsAdmin, removeToken } from "./utils/auth";

function Results() {
    const [results, setResults] = useState([]);
    const [status, setStatus] = useState("LOADING"); // LOADING, ACTIVE, CLOSED, ERROR
    const [endTime, setEndTime] = useState(null);
    const [countdown, setCountdown] = useState("");
    const [message, setMessage] = useState("");

    const isAdmin = getIsAdmin();

    // 1. Fetch Schedule Status & Results
    useEffect(() => {
        const fetchStatusAndResults = async () => {
            try {
                // Fetch schedule status
                const configRes = await fetch("http://localhost:8080/api/election/config");
                if (configRes.ok) {
                    const configData = await configRes.json();
                    setStatus(configData.status);
                    if (configData.end_time) {
                        setEndTime(new Date(configData.end_time));
                    }

                    // Fetch results if closed, or if admin is auditing
                    if (configData.status === "CLOSED" || isAdmin) {
                        const resultsRes = await fetch(`http://localhost:8080/api/voting/results?is_admin=${isAdmin}`);
                        if (resultsRes.ok) {
                            const resultsData = await resultsRes.json();
                            setResults(resultsData);
                        } else {
                            const errText = await resultsRes.text();
                            setMessage(errText || "Failed to load results.");
                        }
                    }
                } else {
                    setStatus("NOT_SCHEDULED");
                }
            } catch (error) {
                console.error(error);
                setStatus("ERROR");
            }
        };

        fetchStatusAndResults();
    }, [isAdmin]);

    // 2. Countdown Timer Effect
    useEffect(() => {
        if (!endTime || status !== "ACTIVE") return;

        const interval = setInterval(() => {
            const now = new Date().getTime();
            const distance = endTime.getTime() - now;

            if (distance < 0) {
                setCountdown("Voting closed. Refreshing...");
                clearInterval(interval);
                window.location.reload();
            } else {
                const days = Math.floor(distance / (1000 * 60 * 60 * 24));
                const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((distance % (1000 * 60)) / 1000);

                setCountdown(`${days}d ${hours}h ${minutes}m ${seconds}s`);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [endTime, status]);

    // Helper: Group results by Position Name
    const getGroupedResults = () => {
        const groups = {};
        results.forEach(res => {
            const pos = res.positionName || "Unassigned Position";
            if (!groups[pos]) {
                groups[pos] = [];
            }
            groups[pos].push(res);
        });

        // Sort candidates in each position by vote count descending
        Object.keys(groups).forEach(pos => {
            groups[pos].sort((a, b) => b.voteCount - a.voteCount);
        });

        return groups;
    };

    const grouped = getGroupedResults();

    // Helper: Calculate total votes for a position group
    const getTotalVotesForPosition = (candidatesList) => {
        return candidatesList.reduce((sum, candidate) => sum + candidate.voteCount, 0);
    };

    return (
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
                        <button onClick={() => { removeToken(); }}> Log Out </button>
                    </Link>
                </div>
            </div>

            <div style={{ padding: "40px", maxWidth: "900px", margin: "0 auto", animation: "fadeIn 0.6s ease-out" }}>
                <h1 style={{ fontSize: "32px", textAlign: "center", marginBottom: "30px" }}>Election Standings</h1>

                {/* Display admin audit notice if viewing active results */}
                {isAdmin && status !== "CLOSED" && (
                    <div style={{ 
                        background: "rgba(99, 102, 241, 0.15)", 
                        border: "1px solid var(--indigo-primary)", 
                        color: "var(--indigo-primary)",
                        borderRadius: "10px", 
                        padding: "12px", 
                        textAlign: "center", 
                        fontWeight: "bold",
                        marginBottom: "30px"
                    }}>
                        ADMIN AUDIT: Viewing live results before election concludes.
                    </div>
                )}

                {/* Case 1: Loading State */}
                {status === "LOADING" && (
                    <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "40px" }}>
                        Loading election status...
                    </div>
                )}

                {/* Case 2: Voting Active (Show Countdown for non-admins) */}
                {status === "ACTIVE" && !isAdmin && (
                    <div style={{ 
                        background: "var(--glass-bg)", 
                        border: "1px solid var(--glass-border)", 
                        borderRadius: "16px", 
                        padding: "50px 30px", 
                        textAlign: "center",
                        boxShadow: "0 8px 32px var(--glass-shadow)"
                    }}>
                        <h2 style={{ fontSize: "24px", color: "var(--teal-accent)" }}>Voting is Currently Active</h2>
                        <p style={{ color: "var(--text-muted)", fontSize: "16px", marginBottom: "30px" }}>
                            Results will be published automatically once the ballot closes.
                        </p>
                        <p style={{ textTransform: "uppercase", fontSize: "12px", color: "var(--text-muted)", letterSpacing: "0.1em", marginBottom: "10px" }}>
                            Time remaining:
                        </p>
                        <div style={{ 
                            fontSize: "36px", 
                            fontWeight: "bold", 
                            fontFamily: "monospace", 
                            background: "rgba(255, 255, 255, 0.05)",
                            display: "inline-block",
                            padding: "10px 30px",
                            borderRadius: "12px",
                            border: "1px solid var(--glass-border)"
                        }}>
                            {countdown || "Calculating..."}
                        </div>
                    </div>
                )}

                {/* Case 3: Election Closed / Admin Auditing (Show Results) */}
                {((status === "CLOSED") || (isAdmin && results.length > 0)) && (
                    <div>
                        {Object.keys(grouped).map(pos => {
                            const candidatesList = grouped[pos];
                            const totalVotes = getTotalVotesForPosition(candidatesList);

                            return (
                                <div key={pos} style={{ 
                                    background: "var(--glass-bg)", 
                                    border: "1px solid var(--glass-border)", 
                                    borderRadius: "16px", 
                                    padding: "30px", 
                                    boxShadow: "0 8px 32px var(--glass-shadow)",
                                    marginBottom: "40px"
                                }}>
                                    <h2 style={{ marginTop: 0, fontSize: "22px", color: "var(--teal-accent)", borderBottom: "1px solid var(--glass-border)", paddingBottom: "10px" }}>
                                        {pos} <span style={{ float: "right", fontSize: "14px", color: "var(--text-muted)" }}>Total Votes: {totalVotes}</span>
                                    </h2>

                                    <div style={{ display: "flex", flexDirection: "column", gap: "25px", marginTop: "20px" }}>
                                        {candidatesList.map((c, index) => {
                                            const pct = totalVotes > 0 ? Math.round((c.voteCount / totalVotes) * 100) : 0;
                                            const isWinner = index === 0 && c.voteCount > 0 && status === "CLOSED";

                                            return (
                                                <div key={c.candidateId} style={{ display: "flex", gap: "20px", alignItems: "center", flexWrap: "wrap" }}>
                                                    <img 
                                                        src={c.imgSrc} 
                                                        alt="Candidate" 
                                                        style={{ width: "60px", height: "60px", borderRadius: "50%", objectFit: "cover", border: "2px solid var(--glass-border)" }} 
                                                    />
                                                    <div style={{ flex: "1 1 300px" }}>
                                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                                                            <span style={{ fontWeight: "600", fontSize: "16px" }}>
                                                                {c.sname} {isWinner && <span style={{ color: "gold", fontSize: "12px", marginLeft: "10px" }}>🏆 Winner</span>}
                                                            </span>
                                                            <span style={{ color: "var(--text-muted)" }}>
                                                                {c.voteCount} vote{c.voteCount !== 1 ? "s" : ""} ({pct}%)
                                                            </span>
                                                        </div>
                                                        {/* Progress bar */}
                                                        <div style={{ width: "100%", height: "12px", background: "rgba(255, 255, 255, 0.05)", borderRadius: "6px", overflow: "hidden", border: "1px solid var(--glass-border)" }}>
                                                            <div style={{ 
                                                                width: `${pct}%`, 
                                                                height: "100%", 
                                                                background: isWinner ? "linear-gradient(135deg, gold, #eab308)" : "linear-gradient(135deg, var(--indigo-primary), var(--teal-accent))",
                                                                transition: "width 1s ease-out-in"
                                                            }} />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Case 4: Not Configured State */}
                {status === "NOT_SCHEDULED" && (
                    <div style={{ 
                        background: "var(--glass-bg)", 
                        border: "1px solid var(--glass-border)", 
                        borderRadius: "12px", 
                        padding: "40px", 
                        textAlign: "center",
                        color: "var(--text-muted)"
                    }}>
                        No active election is scheduled. Please contact the administrator.
                    </div>
                )}

                {/* Case 5: Error State */}
                {status === "ERROR" && (
                    <div style={{ 
                        background: "rgba(244, 63, 94, 0.15)", 
                        border: "1px solid var(--red-accent)", 
                        color: "var(--red-accent)",
                        borderRadius: "12px", 
                        padding: "40px", 
                        textAlign: "center"
                    }}>
                        {message || "Error connecting to the election server. Please try again later."}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Results;