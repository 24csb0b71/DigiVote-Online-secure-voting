import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getIsAdmin, removeToken } from "./utils/auth";

function Admin(){
    const [candidates, setCandidates] = useState([]);
    const [message, setMessage] = useState(""); 
    const [positionName, setPositionName] = useState({});
    const [candidateName, setCandidateName] = useState({});
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [scheduleStatus, setScheduleStatus] = useState("NOT_SCHEDULED");

    const isAdmin = getIsAdmin();

    useEffect(() => {
        if (!isAdmin) return;

        // Fetch pending candidates
        fetch("http://localhost:8080/api/candidate/allpending")
            .then(response => response.json())
            .then(data => {
                setCandidates(data);
                data.forEach(candidate => {
                    fetch(`http://localhost:8080/api/position/${candidate.positionId}/name`)
                        .then(res => res.text())
                        .then(name => {
                            setPositionName(prev => ({
                                ...prev,
                                [candidate.positionId]: name
                            }));
                        });
                });
            })
            .catch(error => console.error(error));

        // Fetch student names to resolve Candidate names
        fetch("http://localhost:8080/api/users/all")
            .then(response => response.json())
            .then(data => {
                const nameMap = {};
                data.forEach(student => {
                    const id = (student.studentId || student.student_id || "").toUpperCase();
                    if (id) {
                        nameMap[id] = student.sName || student.sname || student.s_name || "Unknown Student";
                    }
                });
                setCandidateName(nameMap);
            })
            .catch(error => console.error(error));

        // Fetch current schedule
        fetch("http://localhost:8080/api/election/config")
            .then(res => {
                if (res.ok) return res.json();
                return null;
            })
            .then(data => {
                if (data) {
                    setStartTime(data.start_time || "");
                    setEndTime(data.end_time || "");
                    setScheduleStatus(data.status || "NOT_STARTED");
                }
            })
            .catch(err => console.error(err));
    }, [isAdmin]);

    const handleSaveSchedule = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!startTime || !endTime) {
            setMessage("Error: Start time and End time are required.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/election/config", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    start_time: startTime,
                    end_time: endTime
                })
            });

            if (response.ok) {
                const data = await response.json();
                setScheduleStatus(data.status);
                setMessage("Election schedule updated and registered successfully!");
            } else {
                setMessage("Failed to update election schedule.");
            }
        } catch (error) {
            console.error(error);
            setMessage("Error connecting to server.");
        }
    };

    const handleApprove = async (candidateId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/candidate/${candidateId}/approve`, {
                method: "POST"
            });
            if (response.ok) {
                setCandidates(prev => prev.filter(c => c.candidateId !== candidateId));
                setMessage("Candidate approved successfully!");
            } else {
                setMessage("Failed to approve candidate.");
            }
        } catch (error) {
            console.error(error);
            setMessage("Error connecting to server.");
        }
    };

    const handleDisapprove = async (candidateId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/candidate/${candidateId}/disapprove`, {
                method: "POST"
            });
            if (response.ok) {
                setCandidates(prev => prev.filter(c => c.candidateId !== candidateId));
                setMessage("Candidate disapproved successfully!");
            } else {
                setMessage("Failed to disapprove candidate.");
            }
        } catch (error) {
            console.error(error);
            setMessage("Error connecting to server.");
        }
    };

    if (!isAdmin) {
        return (
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "var(--bg-start)" }}>
                <h1 style={{ color: "var(--red-accent)", fontSize: "40px" }}>Access Denied</h1>
                <p style={{ color: "var(--text-muted)", fontSize: "18px", marginBottom: "20px" }}>Admin credentials are required to view this page.</p>
                <Link to="/dashboard">
                    <button className="submit" style={{ width: "auto", padding: "10px 24px" }}>Back to Dashboard</button>
                </Link>
            </div>
        );
    }

    return (
        <div>
            <div className="headers">
                <div className="logo" style={{ fontWeight: "700", fontSize: "20px", color: "var(--teal-accent)" }}>DigiVote</div>
                <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
                    <Link to = "/dashboard">Dashboard</Link>
                    <Link to = "/voting">Voting</Link>
                    <Link to = "/candidate">Apply as Candidate</Link>
                    <Link to = "/results">Results</Link>
                    {getIsAdmin() && <Link to = "/admin">Admin</Link>}
                    <Link to="/">
                        <button onClick={() => { removeToken(); }}> Log Out </button>
                    </Link>
                </div>
            </div>

            <div style={{ padding: "40px", maxWidth: "900px", margin: "0 auto" }}>
                <h1 style={{ fontSize: "32px", marginBottom: "30px", textAlign: "center" }}>Admin Control Panel</h1>

                {message && (
                    <div style={{ 
                        background: message.includes("Failed") || message.includes("Error") ? "rgba(244, 63, 94, 0.15)" : "rgba(6, 182, 212, 0.15)",
                        border: message.includes("Failed") || message.includes("Error") ? "1px solid var(--red-accent)" : "1px solid var(--teal-accent)",
                        color: message.includes("Failed") || message.includes("Error") ? "var(--red-accent)" : "var(--teal-accent)",
                        borderRadius: "10px",
                        padding: "12px",
                        textAlign: "center",
                        fontWeight: "bold",
                        marginBottom: "35px"
                    }}>
                        {message}
                    </div>
                )}

                {/* Election Scheduler Form */}
                <div style={{ 
                    background: "var(--glass-bg)", 
                    border: "1px solid var(--glass-border)", 
                    borderRadius: "16px", 
                    padding: "30px", 
                    boxShadow: "0 8px 32px var(--glass-shadow)",
                    marginBottom: "40px"
                }}>
                    <h2 style={{ marginTop: 0, fontSize: "22px", borderBottom: "1px solid var(--glass-border)", paddingBottom: "10px" }}>
                        Election Scheduler Manager
                    </h2>
                    <form onSubmit={handleSaveSchedule} style={{ marginTop: "20px" }}>
                        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
                            <div style={{ flex: "1 1 200px" }}>
                                <p>Start Time</p>
                                <input 
                                    type="datetime-local" 
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)} 
                                />
                            </div>
                            <div style={{ flex: "1 1 200px" }}>
                                <p>End Time</p>
                                <input 
                                    type="datetime-local" 
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)} 
                                />
                            </div>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
                            <span style={{ color: "var(--text-muted)" }}>Current status: <strong style={{ color: "var(--teal-accent)" }}>{scheduleStatus}</strong></span>
                            <button className="submit" type="submit" style={{ width: "auto", padding: "10px 24px" }}>
                                Save & Register Tasks
                            </button>
                        </div>
                    </form>
                </div>

                {/* Pending Candidate Approvals */}
                <h2 style={{ fontSize: "22px", marginBottom: "20px" }}>Pending Candidate Applications</h2>
                {candidates.length === 0 ? (
                    <div style={{ 
                        background: "var(--glass-bg)", 
                        border: "1px solid var(--glass-border)", 
                        borderRadius: "12px", 
                        padding: "24px", 
                        textAlign: "center",
                        color: "var(--text-muted)"
                    }}>
                        No pending candidate applications to approve.
                    </div>
                ) : (
                    <div className="card-grid" style={{ padding: 0 }}>
                        {candidates.map(candidate => (
                            <div key={candidate.candidateId} className="glass-card">
                                <img src = {candidate.img_src} className = "images" alt="candidate" />
                                <h3>{candidateName[(candidate.studentId || candidate.student_id || "").toUpperCase()] || "Unknown Student"}</h3>
                                <h4>Position: {positionName[candidate.positionId] || "Loading..."}</h4>
                                <p style={{ fontSize: "14px", fontStyle: "italic" }}>
                                    " {candidate.manifesto} "
                                </p>
                                <div style={{ display: "flex", gap: "10px", width: "100%" }}>
                                    <button 
                                        onClick={() => handleApprove(candidate.candidateId)}
                                        style={{ background: "linear-gradient(135deg, var(--teal-accent), var(--teal-hover))" }}
                                    >
                                        Approve
                                    </button>
                                    <button 
                                        onClick={() => handleDisapprove(candidate.candidateId)}
                                        style={{ background: "linear-gradient(135deg, var(--red-accent), var(--red-hover))" }}
                                    >
                                        Disapprove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Admin;
