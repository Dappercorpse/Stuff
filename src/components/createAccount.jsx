import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase.js';
import '../styles/createAccount.css';

function toEmail(username) {
  return username.trim().toLowerCase() + '@example.com';
}

function PasswordField({ placeholder, value, onChange, autoComplete }) {
  let [visible, setVisible] = useState(false);

  return (
    <div className='createAccountPasswordWrap'>
      <input
        className='createAccountInput'
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
      />
      <button
        className='createAccountToggle'
        type='button'
        onClick={() => setVisible(!visible)}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

export function CreateAccount() {
  let [username, setUsername] = useState('');
  let [password, setPassword] = useState('');
  let [confirmPassword, setConfirmPassword] = useState('');
  let [errors, setErrors] = useState([]);
  let [success, setSuccess] = useState('');
  let [submitting, setSubmitting] = useState(false);
  let navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setSuccess('');

    let cleanUsername = username.trim().toLowerCase();
    let problems = [];

    if (!cleanUsername) {
      problems.push('Enter a username.');
    } else if (/\s/.test(cleanUsername)) {
      problems.push('Username cannot contain spaces.');
    } else if (cleanUsername.includes('@')) {
      problems.push('Username cannot include @.');
    }

    if (password.length < 6) {
      problems.push('Password must be at least 6 characters.');
    }

    if (password !== confirmPassword) {
      problems.push('Passwords do not match.');
    }

    if (problems.length > 0) {
      setErrors(problems);
      return;
    }

    setErrors([]);
    setSubmitting(true);

    let { data, error } = await supabase.auth.signUp({
      email: toEmail(cleanUsername),
      password,
      options: { data: { login_id: cleanUsername } },
    });

    setSubmitting(false);

    if (error) {
      setErrors([error.message]);
      return;
    }

    if (data?.session) {
      navigate('/', { replace: true });
      return;
    }

    setSuccess('Account created. You can now sign in.');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
  }

  return (
    <div className='createAccountPage'>
      <form className='createAccountCard' onSubmit={handleSubmit}>
        <h1 className='createAccountTitle'>Create Account</h1>

        <input
          className='createAccountInput'
          type='text'
          placeholder='Username'
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete='username'
        />

        <PasswordField
          placeholder='Password'
          value={password}
          onChange={setPassword}
          autoComplete='new-password'
        />

        <PasswordField
          placeholder='Confirm password'
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete='new-password'
        />

        <button
          className='createAccountButton primary'
          type='submit'
          disabled={submitting}
        >
          {submitting ? 'Creating account...' : 'Create account'}
        </button>

        <NavLink className='createAccountButton' to='/login'>
          Back to sign in
        </NavLink>

        <NavLink className='createAccountButton' to='/'>
          Back to library
        </NavLink>

        {errors.map((error) => (
          <p key={error} className='createAccountMessage'>{error}</p>
        ))}
        {success && <p className='createAccountMessage success'>{success}</p>}
      </form>
    </div>
  );
}
