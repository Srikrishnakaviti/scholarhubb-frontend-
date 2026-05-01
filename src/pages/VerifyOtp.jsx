import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function VerifyOtp() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [timer, setTimer] = useState(30);

  const inputs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const finalOtp = otp.join("");

    if (finalOtp.length !== 6) {
      setMessage("Enter full OTP");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("http://localhost:8080/api/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          otp: finalOtp
        })
      });

      const data = await res.text();
      let textMessage = data;

      try {
        const parsed = JSON.parse(data);
        if (parsed.message) textMessage = parsed.message;
      } catch (ignore) {
        // plain text response
      }

      if (res.ok) {
        alert("🎉 Account verified successfully!");
        setTimeout(() => {
          navigate("/login");
        }, 1000);
      } else {
        setMessage(textMessage || "Invalid OTP");
      }
    } catch {
      setMessage("Server error");
    }

    setLoading(false);
  };

  const handleResend = async () => {
    if (!email) return;

    setTimer(30);
    await fetch("http://localhost:8080/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "temp123" }),
    });

    alert("OTP resent");
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h2>Verify OTP</h2>
      <p>OTP sent to {email || "your email"}</p>

      <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "20px" }}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputs.current[index] = el)}
            type="text"
            maxLength="1"
            value={digit}
            onChange={(e) => handleChange(e.target.value, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            style={{
              width: "50px",
              height: "50px",
              textAlign: "center",
              fontSize: "20px",
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
            }}
          />
        ))}
      </div>

      <button
        onClick={handleVerify}
        disabled={loading}
        style={{
          marginTop: "24px",
          padding: "12px 24px",
          borderRadius: "12px",
          border: "none",
          background: "#4f46e5",
          color: "white",
          cursor: loading ? "not-allowed" : "pointer",
          fontSize: "16px",
        }}
      >
        {loading ? "Verifying..." : "Verify OTP"}
      </button>

      <div style={{ marginTop: "18px" }}>
        {timer > 0 ? (
          <p>Resend OTP in {timer}s</p>
        ) : (
          <button
            onClick={handleResend}
            style={{
              padding: "10px 18px",
              borderRadius: "10px",
              border: "1px solid #4f46e5",
              background: "white",
              color: "#4f46e5",
              cursor: "pointer",
            }}
          >
            Resend OTP
          </button>
        )}
      </div>

      {message && <p style={{ color: "red", marginTop: "16px" }}>{message}</p>}
    </div>
  );
}
