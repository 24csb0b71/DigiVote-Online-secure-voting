import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { setToken } from "./utils/auth";

function Login(){
    
    const navigate = useNavigate();

    useEffect(() => {
        document.body.style.backgroundColor = "rgb(18, 110, 141)";

        return () => {
            document.body.style.backgroundColor = "";
        };
    }, []);

    const [user_id, setUserId] = useState("");
    const [pass_id, setPassword] = useState("");
    const [showError, setShowError] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        const response = await fetch("http://localhost:8080/api/users/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                studentId: user_id,
                password: pass_id
            })
        });

       const data = await response.json();

        console.log(data);

        if (response.ok){
            console.log("login successful");
            setToken(data.token);
            navigate("/dashboard");
        }
        else{
            setShowError(true);
            console.error("Login Failed:", data);
        }
        //console.log("Submitting User ID:", user_id);
        //console.log("Submitting Password:", pass_id);
    }

    return (
        <div className="loginPage">
            <div className="loginContainer">
            <div className="heading">
                <h1>Welcome to DigiVote</h1>
                <h3>Online Voting Platform</h3>
            </div>
            <form onSubmit={submit}>
                <p>UserName: </p>
                <input placeholder="Enter RollNo." 
                value={user_id}
                onChange={(e) => setUserId(e.target.value)}>
                </input>
            
                <p>PassWord </p>
                <input placeholder="Enter Password"   type="password"
                value={pass_id}
                onChange={(e) => setPassword(e.target.value)}>

                </input>

                <button className="submit" type="submit">
                    Submit
                </button>

                <Link to="/register">
                <p style={{ justifySelf: "center" }}>Not Registered? Sign Up</p>
                </Link>
                <div className="error">
                    {showError && <p style={{color : "red"}}>Error Invalid Login / User ID Try again</p>}
                </div>
            </form>
            
            </div>
        </div>
    )
}

export default Login