import { Link } from "react-router-dom";
import { useState } from "react";
import "./register.scss";
import { useNavigate } from "react-router-dom";


const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if(formData.password !== formData.confirmPassword) {
      return setError("Passwords don't coincide")
    }

    try {
      const res = await fetch("http://localhost:5001/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: formData.username,
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed"); 
      }

      console.log("Registered user: ", data);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  };
  
  return (
    <div className="register">
      <div className="card">
        <div className="left">
          <h1>Hello, reader!</h1>
          <span>Ai cont deja? Conectează-te</span>
          <Link to="/login">
          <button>Conectează-te</button>
          </Link>
        </div>
        <div className="right">
          <h1>Înregistrare</h1>
          <form onSubmit={handleSubmit}>
            <input 
              type="text" 
              name="username"
              placeholder="Nume de utilizator" 
              value={formData.username}
              onChange={handleChange}
            />

            <input 
              type="text" 
              name="name"
              placeholder="Nume" 
              value={formData.name}
    onChange={handleChange}
    />
            
            <input 
            type="email" 
            name="email"
            placeholder="Email" 
            value={formData.email}
    onChange={handleChange}
            />

            <input 
            type="password" 
            name="password"
            placeholder="Parolă" 
            value={formData.password}
    onChange={handleChange}
            />
            
            <input 
            type="password"
            name="confirmPassword" 
            placeholder="Confirmare Parolă" 
            value={formData.confirmPassword}
    onChange={handleChange}
            />
             <button type="submit">Înregistrează-te</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;

