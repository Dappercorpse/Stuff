import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase.js';
import '../styles/login.css';

function toEmail(id) {
  return id.trim().toLowerCase() + '@example.com';
}

export function Login() {
  let location = useLocation();
  let [id, setId] = useState('');
  let [password, setPassword] = useState('');
  let [showPassword, setShowPassword] = useState(false);
  let [message, setMessage] = useState(location.state?.message || '');
  let navigate = useNavigate();

  async function signIn(event) {
    event.preventDefault();
    let { error } = await supabase.auth.signInWithPassword({ email: toEmail(id), password });
    if (error) {
      setMessage(error.message);
      return;
    }
    navigate('/', { replace: true });
  }

  return (
    <div className='loginPage'>
      <form className='loginCard' onSubmit={signIn}>
        <h1 className='loginTitle'>Music Library</h1>
        <input
          className='loginInput'
          type='text'
          placeholder='ID'
          value={id}
          onChange={(e) => setId(e.target.value)}
        />
        <div className='passwordWrap'>
          <input
            className='loginInput'
            type={showPassword ? 'text' : 'password'}
            placeholder='Password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            className='toggleButton'
            type='button'
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? 'Hide Password' : 'Show Password'}
          </button>
        </div>
        <button className='loginButton primary' type='submit'>Sign in</button>
        <button className='loginButton' type='button' onClick={() => navigate('/create-account')}>
          Create account
        </button>
        <NavLink className='loginButton' to='/'>Back to library</NavLink>
        <p className='loginMessage'>{message}</p>
      </form>
    </div>
  );
}
