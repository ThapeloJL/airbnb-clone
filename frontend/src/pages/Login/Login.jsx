import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import api from '../../services/api';
import { useAuth } from '../../context/AuthContextState';
import { getApiError } from '../../utils/apiError';
import { homeAfterLogin } from '../../utils/roles';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors = {};

    if (!username.trim()) nextErrors.username = 'Username is required';
    if (!password) {
      nextErrors.password = 'Password is required';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    if (!validate()) return;

    setLoading(true);

    try {
      const response = await api.post('/users/login', {
        name: username,
        password
      });
      login(response.data.user, response.data.token);
      navigate(homeAfterLogin(response.data.user.role));
    } catch (error) {
      setApiError(getApiError(error, 'Unable to log in. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login_page">
      <form className="login_card" onSubmit={handleSubmit} noValidate>
        <div className="login_brand">
          <button
            type="button"
            className="login_logo"
            onClick={() => navigate('/')}
            aria-label="Airbnb home"
          >
            <img src="/images/logo.svg" alt="" />
          </button>
          <h1>Log in</h1>
        </div>
        <p>Use your username and password to continue.</p>

        {apiError && <div className="feedback feedback_error">{apiError}</div>}

        <label>
          Username
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter your username"
          />
          {errors.username && <span>{errors.username}</span>}
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
          />
          {errors.password && <span>{errors.password}</span>}
        </label>

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </main>
  );
}

export default Login;
