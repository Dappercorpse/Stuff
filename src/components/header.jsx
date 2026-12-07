import { useState } from 'react';
import UploadIcon from '../assets/images/UploadIcon.png';
import { NavLink } from 'react-router-dom';
import userIcon from '../assets/images/userIcon.svg';

export function Header({
  queueNumber,
  onUpload,
  uploading = false,
  uploadProgress = { current: 0, total: 0 },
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
              <p>{loginId}</p>
              <button
                className='accountClose'
                onClick={() => setAccountDet(false)}
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <button onClick={onLogOut}>Log out</button>
            <NavLink className='changePW' to='/change-password'>Change Password</NavLink>
            <button onClick={onDelete}>Delete Account</button>
          </div>
        )}
        <NavLink to='/' end className='headerItem js-header-item'>Library</NavLink>
        <NavLink to='/queue' className='headerItem js-header-item'>Queue({queueNumber})</NavLink>
      </div>

      <div className='functions'>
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
      </div>

      <div className='links'>
        <NavLink to='/' className='navSongs'>Songs</NavLink>
        <NavLink to='/albums' className='navAlbums'>Albums</NavLink>
        <NavLink to='/artists' className='navArtists'>Artists</NavLink>
      </div>
    </div>
  );
}
