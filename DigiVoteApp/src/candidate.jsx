import { useState } from "react";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import styles from './candidate.module.css'
import { getStudentId, getIsAdmin, removeToken } from "./utils/auth";

function Candidates(){

    const [positionId, setPositionId] = useState("");
    const [imageSrc, setImageSrc] = useState("");
    const [manifesto, setManifesto] = useState("");
    const [showError, setShowError] = useState(false);
    const [positions, setPositions] = useState([]);

    const submit = async (event) => {
        event.preventDefault();
        const response = await fetch(
            "http://localhost:8080/api/candidate/add",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                studentId: getStudentId()?.toUpperCase(),
                positionId: positionId,
                manifesto: manifesto,
                img_src: imageSrc
            })    
            }
        );

        const data = await response.text();

        if (response.ok) {
            alert("Application Submitted Successfully");

            setPositionId("");
            setManifesto("");
            setImageSrc("");
            setShowError(false);
        }
        else {
            setShowError(true);
            console.error(data);
        }
    };

        useEffect(() => {
        fetch("http://localhost:8080/api/position/all")
            .then(response => response.json())
            .then(data => setPositions(data))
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
                        <button onClick={() => { removeToken(); }}> Log Out</button>
                    </Link>
                </div>
            </div>

            <div className="loginPage">
                <div className="loginContainer">
                    <form onSubmit={submit}>
                        <p>Enter Position</p>
                        <select
                            value={positionId}
                            onChange={(e) => setPositionId(e.target.value)}
                        >
                            <option value="">Select Position</option>

                            {positions.map(position => (
                                <option
                                    key={position.positionId}
                                    value={position.positionId}
                                >
                                    {position.positionName}
                                </option>
                            ))}
                        </select>
                    
                        <p>Enter Manifesto </p>
                        <input placeholder="Enter Manifesto"
                        value={manifesto}
                        onChange={(e) => setManifesto(e.target.value)}>

                        </input>

                        <p>Enter Image Src </p>
                        <input placeholder="Enter Image src"
                        value={imageSrc}
                        onChange={(e) => setImageSrc(e.target.value)}>

                        </input>

                        <button className = "submit" type = "submit">
                            Submit
                        </button>

                        <div className="error">
                            {showError && <p style={{color : "red"}}>Error Invalid Try again</p>}
                        </div>

                    </form>
                </div>
            </div>
        </div>
        
    )
}

export default Candidates