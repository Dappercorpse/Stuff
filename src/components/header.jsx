import { useState } from 'react';
import UploadIcon from '../assets/images/UploadIcon.png';
import { NavLink } from 'react-router-dom';
import userIcon from '../assets/images/userIcon.svg';

export function Header({
  queueNumber,
  onUpload,
  uploading = false,
  uploadProgress = { current: 0, total: 0 },
  isLoggedIn = false,
  onRequireLogin,
  loginId,
  onLogOut,
  onDelete,
}) {
  let [accountDet, setAccountDet] = useState(false);

  function handleFile(event) {
    let input = event.target;
    let files = Array.from(input.files || []);
    input.value = '';
    if (files.length > 0 && !uploading) {
      onUpload(files);
    }
  }

  function toggleAccDet() {
    setAccountDet((prev) => !prev);
  }

  let uploadLabel = uploading && uploadProgress.total > 0
    ? `Uploading ${uploadProgress.current}/${uploadProgress.total}`
    : uploading
      ? 'Uploading...'
      : 'Upload';

  return (
    <div className='header'>
      <div className='tabs'>
        <img className='accountIcon' src={userIcon} onClick={toggleAccDet} alt='' />
        {accountDet && (
          <div className='accountClicked'>
            <div className='accountClickedTop'>
              <p>{isLoggedIn ? loginId : 'Not signed in'}</p>
              <button
                className='accountClose'
                onClick={() => setAccountDet(false)}
                aria-label='Close'
              >
                ×
              </button>
            </div>
            {isLoggedIn ? (
              <>
                <button onClick={() => { setAccountDet(false); onLogOut(); }}>Log out</button>
                <NavLink
                  className='changePW'
                  to='/change-password'
                  onClick={() => setAccountDet(false)}
                >
                  Change Password
                </NavLink>
                <button onClick={() => { setAccountDet(false); onDelete(); }}>Delete Account</button>
              </>
            ) : (
              <>
                <NavLink
                  className='changePW'
                  to='/login'
                  onClick={() => setAccountDet(false)}
                >
                  Sign in
                </NavLink>
                <NavLink
                  className='changePW'
                  to='/create-account'
                  onClick={() => setAccountDet(false)}
                >
                  Create account
                </NavLink>
              </>
            )}
          </div>
        )}
        <NavLink to='/' end className='headerItem js-header-item'>Library</NavLink>
        <NavLink to='/queue' className='headerItem js-header-item'>Queue({queueNumber})</NavLink>
      </div>

      <div className='functions'>
        {isLoggedIn ? (
          <>
            <label
              htmlFor='uploadInput'
              id='upload'
              className={`headerItem js-header-item${uploading ? ' disabled' : ''}`}
              aria-disabled={uploading}
            >
              <img src={UploadIcon} alt='Upload Icon' />
              {uploadLabel}
            </label>
            <input
              id='uploadInput'
              className='uploadInputHidden'
              type='file'
              accept='.mp3,audio/mpeg'
              multiple
              disabled={uploading}
              onChange={handleFile}
            />
          </>
        ) : (
          <button
            type='button'
            id='upload'
            className='headerItem js-header-item'
            onClick={onRequireLogin}
          >
            <img src={UploadIcon} alt='Upload Icon' />
            Upload
          </button>
        )}
      </div>

      <div className='links'>
        <NavLink to='/' className='navSongs'>Songs</NavLink>
        <NavLink to='/albums' className='navAlbums'>Albums</NavLink>
        <NavLink to='/artists' className='navArtists'>Artists</NavLink>
      </div>
    </div>
  );
}
