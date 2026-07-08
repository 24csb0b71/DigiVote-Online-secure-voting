import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Otp() {
    const [otp, setOtp] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const navigate = useNavigate();

    const submit = async (event) => {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        const studentId = localStorage.getItem('studentId');

        if (!otp) {
            setErrorMessage("Please enter the OTP.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/users/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ student_id: studentId, otp: otp })
            });

            if (!response.ok) {
                const errorText = await response.text();
                setErrorMessage(errorText || "Invalid or expired OTP.");
                return;
            }

            setSuccessMessage("Verified! Redirecting to login...");
            localStorage.removeItem('email');
            localStorage.removeItem('studentId');

            setTimeout(() => navigate("/"), 1500);

        } catch (error) {
            setErrorMessage("Network error. Please try again.");
            console.error("OTP verification error:", error);
        }
    };

    return (
        <div className="loginPage">
            <form onSubmit={submit}>
                <p>Enter the OTP sent to your email</p>
                <input
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                />
                <button className="submit" type="submit">Verify</button>

                <div className="message-container" style={{ marginTop: "10px", textAlign: "center" }}>
                    {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
                    {successMessage && <p style={{ color: "lightgreen" }}>{successMessage}</p>}
                </div>
            </form>
        </div>
    );
}

export default Otp;