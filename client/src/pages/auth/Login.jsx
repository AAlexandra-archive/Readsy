import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/authContext";
import "./login.scss";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault(); // prevent page refresh

    try {
      await login(formData.email, formData.password);
      setError(null);
      navigate("/"); // redirect to homepage after login
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login">
      <div className="card">
        <div className="left">
          <h1>Hello, reader!</h1>
          <span>Nu ai cont? Înregistrează-te</span>
          <Link to="/register">
            <button>Înregistrează-te</button>
          </Link>
        </div>

        <div className="right">
          <h1>Conectare</h1>
          <form onSubmit={handleLogin}>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Parolă"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button type="submit">Conectează-te</button>
          </form>

          {error && <p className="error">{error}</p>}
        </div>
      </div>
    </div>
  );
};

export default Login;
