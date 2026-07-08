
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useState } from "react";
import { getStudentId, getIsAdmin, removeToken } from "./utils/auth";

function Voting(){

    const [candidates, setCandidates] = useState([]);
    const [message, setMessage] = useState(""); 
    const [positionName,setPositionName] = useState({});
    const [candidateName,setCandidateName] = useState({});
    const [electionStatus, setElectionStatus] = useState("LOADING");

    const submit = async (candidateId,positionId) => {
        if (electionStatus !== "ACTIVE") {
            setMessage("Voting is not currently active!");
            return;
        }

        const response = await fetch("http://localhost:8080/api/voting/vote", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                voter_id: getStudentId()?.toUpperCase(),
                position_id: positionId,
                candidate_id: candidateId
            })
        });

        const msg = await response.text();  
        setMessage(msg); 
        console.log("Voting Complete");
        console.log(positionId);
        console.log(candidateId);
        console.log(getStudentId()?.toUpperCase());
    }

    useEffect(() => {
        fetch("http://localhost:8080/api/election/config")
            .then(res => {
                if (res.ok) return res.json();
                return null;
            })
            .then(data => {
                if (data) {
                    setElectionStatus(data.status);
                } else {
                    setElectionStatus("NOT_SCHEDULED");
                }
            })
            .catch(err => {
                console.error(err);
                setElectionStatus("ERROR");
            });
    }, []);

    useEffect(() => {
        fetch("http://localhost:8080/api/candidate/all")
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
    }, []);

    useEffect(() => {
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
    }, []);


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
                            <button onClick={() => { removeToken(); }}>
                                Log Out
                            </button>
                        </Link>
                    </div>
                </div>

                <div style={{ padding: "40px 20px", maxWidth: "1200px", margin: "0 auto" }}>
                    <h1 style={{ textAlign: "center", fontSize: "32px", marginBottom: "10px" }}>Active Ballot Box</h1>
                    <p style={{ textAlign: "center", color: "var(--text-muted)", marginBottom: "30px" }}>
                        Cast your vote for each position. You can only vote once per position.
                    </p>

                    {electionStatus !== "ACTIVE" && (
                        <div style={{ 
                            background: "rgba(244, 63, 94, 0.15)", 
                            border: "1px solid var(--red-accent)", 
                            color: "var(--red-accent)",
                            borderRadius: "10px", 
                            padding: "15px", 
                            textAlign: "center", 
                            fontWeight: "bold",
                            marginBottom: "30px"
                        }}>
                            Voting is currently closed or inactive. Status: {electionStatus}
                        </div>
                    )}

                    {message && (
                        <div style={{ 
                            background: message.includes("successfully") ? "rgba(6, 182, 212, 0.15)" : "rgba(244, 63, 94, 0.15)",
                            border: message.includes("successfully") ? "1px solid var(--teal-accent)" : "1px solid var(--red-accent)",
                            color: message.includes("successfully") ? "var(--teal-accent)" : "var(--red-accent)",
                            borderRadius: "10px",
                            padding: "12px",
                            textAlign: "center",
                            fontWeight: "bold",
                            marginBottom: "35px"
                        }}>
                            {message}
                        </div>
                    )}

                    <div className="card-grid">
                        {candidates.map(candidate => (
                            <div key={candidate.candidateId} className="glass-card">
                                <img src = {candidate.img_src} className = "images" alt="candidate" />
                                <h3>{candidateName[(candidate.studentId || candidate.student_id || "").toUpperCase()] || "Loading Candidate Name..."}</h3>
                                <h4>{positionName[candidate.positionId] || "Loading Position..."}</h4>
                                <p style={{ fontSize: "14px", fontStyle: "italic" }}>
                                    " {candidate.manifesto} "
                                </p>
                                <button
                                    disabled={electionStatus !== "ACTIVE"}
                                    onClick={() => submit(candidate.candidateId, candidate.positionId)}
                                    style={{
                                        background: electionStatus !== "ACTIVE" ? "var(--text-muted)" : "linear-gradient(135deg, var(--teal-accent), var(--teal-hover))",
                                        cursor: electionStatus !== "ACTIVE" ? "not-allowed" : "pointer"
                                    }}
                                >
                                    {electionStatus === "ACTIVE" ? "Cast Vote" : "Closed"}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )
}

export default Voting;