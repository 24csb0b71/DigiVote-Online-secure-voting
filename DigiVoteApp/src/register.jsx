import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";

function Register(){

    useEffect(() => {
        document.body.style.backgroundColor = "rgb(18, 110, 141)";

        return () => {
            document.body.style.backgroundColor = "";
        };
    }, []);

    const [user_id, setUserId] = useState("");
    const [pass_id, setPassword] = useState("");
    const [pass_id2, setPassword2] = useState("");
    const [email,setEmailId] = useState("");
    const [rollno,setRollNo] = useState("");
    
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const navigate = useNavigate();

    const submit = async (event) => {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");
        localStorage.setItem('email', email);

        if (!user_id || !pass_id || !pass_id2 || !email || !rollno) {
            setErrorMessage("All fields are required.");
            return;
        }

        try {
            // 1. Call check_register to validate inputs
            const checkResponse = await fetch("http://localhost:8080/api/users/check_register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    pass_id: pass_id,
                    pass_id2: pass_id2,
                    email: email,
                    rollno: rollno
                })
            });

            if (!checkResponse.ok) {
                const errorText = await checkResponse.text();
                setErrorMessage(errorText || "Validation failed.");
                return;
            }

            // 2. Call register to complete registration
            const registerResponse = await fetch("http://localhost:8080/api/users/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    student_id: rollno,
                    email_id: email,
                    s_name: user_id,
                    password: pass_id
                })
            });

            if (!registerResponse.ok) {
                const errorText = await registerResponse.text();
                setErrorMessage(errorText || "Registration failed.");
                return;
            }
            
            const otpResponse = await fetch("http://localhost:8080/api/users/send-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ student_id: rollno, email_id: email })
            });

            if (!otpResponse.ok) {
                const errorText = await otpResponse.text();
                setErrorMessage(errorText || "Failed to send OTP.");
                return;
            }

            setSuccessMessage("OTP sent! Redirecting...");
            setTimeout(() => {
                navigate("/otp");   
            }, 1500);



        } catch (error) {
            setErrorMessage("Network error. Please try again.");
            console.error("Registration error:", error);
        }
    }

    return (
        <div className="loginPage">
            <form onSubmit={submit}>
                <p>UserName: </p>
                <input placeholder="Enter Registered Name" 
                value={user_id}
                onChange={(e) => setUserId(e.target.value)}>
                </input>
            
                <p>PassWord </p>
                <input placeholder="Enter Password" 
                type="password"
                value={pass_id}
                onChange={(e) => setPassword(e.target.value)}>

                </input>

                <p>ReEnter PassWord </p>
                <input placeholder="Enter Password" 
                type="password"
                value={pass_id2}
                onChange={(e) => setPassword2(e.target.value)}>

                </input>

                <p>Enter Email ID</p>
                <input placeholder="Enter Email ID" 
                value={email}
                onChange={(e) => setEmailId(e.target.value)}>
                </input>

                <p>Enter RollNo </p>
                <input placeholder="Enter RollNo" 
                value={rollno}
                onChange={(e) => setRollNo(e.target.value)}>
                </input>

                <button className="submit" type="submit">
                    Submit
                </button>

                <Link to="/">
                <p style={{ justifySelf: "center" }}>Already Registered? Log In</p>
                </Link>

                <div className="message-container" style={{ marginTop: "10px", textAlign: "center" }}>
                    {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
                    {successMessage && <p style={{ color: "lightgreen" }}>{successMessage}</p>}
                </div>
            </form>
            
        </div>
    )
}

export default Register;