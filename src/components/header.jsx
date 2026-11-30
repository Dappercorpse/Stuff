import { useRef, useState } from 'react';
import UploadIcon from '../assets/images/UploadIcon.png'
import {NavLink} from 'react-router-dom';
import userIcon from '../assets/images/userIcon.svg';


export function Header({queueNumber, onUpload, loginId, onLogOut, onDelete}){
    let [accountDet, setAccountDet] = useState(false);
    let fileInput = useRef(null);
    
    function handleFile() {
      let files = Array.from(fileInput.current.files);
      if (files.length > 0) onUpload(files);
      fileInput.current.value = '';
    }
    
    function toggleAccDet(){
      if (accountDet){
        setAccountDet(false)
      }
      else{
        setAccountDet(true)
      }
    }

    return(
        <div className='header'>
            <div className='tabs'>
                <img className='accountIcon'src={userIcon} onClick={toggleAccDet} alt="" />
            {
                accountDet &&
              <div className='accountClicked'>
                <div className='accountClickedTop'>
                  <p>{loginId}</p>
                  <button className='accountClose' onClick={() => setAccountDet(false)} aria-label='Close'>×</button>
                </div>
                <button onClick={onLogOut}>Log out</button>
                <NavLink className='changePW' to='/change-password'>Change Password</NavLink>
                <button onClick={onDelete}>Delete Account</button>
              </div>
            }
                <NavLink to='/' end className='headerItem js-header-item'>Library</NavLink>
                <NavLink to='/queue' className='headerItem js-header-item'>Queue({queueNumber})</NavLink>
            </div>

            <div className='functions'>
                    <button id='upload' className='headerItem js-header-item' onClick={() => fileInput.current.click()}>
                        <img src={UploadIcon} alt='Upload Icon' />
                        Upload
                    </button>
                    <input type='file' accept='.mp3,audio/mpeg' multiple ref={fileInput} onChange={handleFile} hidden />

            </div>
            <div className='links'>
              <NavLink to='/' className='navSongs'>Songs</NavLink>
              <NavLink to='/albums' className='navAlbums'>Albums</NavLink>
              <NavLink to='/artists' className='navArtists'>Artists</NavLink>
            </div>
    </div>
    )
}