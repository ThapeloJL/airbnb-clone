import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import api from '../../services/api';
import { useAuth } from '../../context/AuthContextState';
import { getApiError } from '../../utils/apiError';
import { homeAfterLogin } from '../../utils/roles';
import airbnbLogo from '../../assets/airbnblogo2.svg';
import '../Login/Login.css';

function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const initialRole = searchParams.get('role') === 'host' ? 'host' : 'user';

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: initialRole
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!/^(?=.*[A-Za-z])(?=.*[0-9]).{8,128}$/.test(form.password)) {
      nextErrors.password = 'Use 8–128 characters with a letter and a number';
    }
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }
    if (!['user', 'host'].includes(form.role)) {
      nextErrors.role = 'Choose User or Host';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    if (loading || !validate()) return;

    setLoading(true);
    try {
      const response = await api.post('/users/register', {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role
      });

      login(response.data.user, response.data.token);
      const from = location.state?.from;
      navigate(
        response.data.user.role === 'user'
          ? (from || '/')
          : homeAfterLogin(response.data.user.role),
        { replace: true }
      );
    } catch (error) {
      setApiError(getApiError(error, 'Unable to create your account.'));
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
            <img src={airbnbLogo} alt="" />
          </button>
          <h1>Sign up</h1>
        </div>
        <p>Create an account to continue.</p>

        {apiError && <div className="feedback feedback_error">{apiError}</div>}

        <fieldset className="register_role">
          <legend>Account type</legend>
          <label>
            <input
              type="radio"
              name="role"
              value="user"
              checked={form.role === 'user'}
              onChange={updateField}
            />
            User
          </label>
          <label>
            <input
              type="radio"
              name="role"
              value="host"
              checked={form.role === 'host'}
              onChange={updateField}
            />
            Host
          </label>
          {errors.role && <span>{errors.role}</span>}
        </fieldset>

        <label>
          Name
          <input
            type="text"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={updateField}
          />
          {errors.name && <span>{errors.name}</span>}
        </label>

        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={updateField}
          />
          {errors.email && <span>{errors.email}</span>}
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            value={form.password}
            onChange={updateField}
          />
          {errors.password && <span>{errors.password}</span>}
        </label>

        <label>
          Confirm password
          <input
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={updateField}
          />
          {errors.confirmPassword && <span>{errors.confirmPassword}</span>}
        </label>

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign up'}
        </button>

        <div className="login_signup_links">
          <p>
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </form>
    </main>
  );
}

export default Register;
