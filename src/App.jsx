import { useState, useRef, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { parseBlob } from 'music-metadata-browser';
import { Login } from './components/login.jsx';
import { CreateAccount } from './components/createAccount.jsx';
import { ChangePassword } from './components/changePassword.jsx';
import { supabase } from './supabase.js';
import { Container } from './components/container';
import { Header } from './components/header';
import { Player } from './components/player';
import { Albums } from './components/albums.jsx';
import { AlbumPage } from './components/albumPage.jsx';
import { Artists } from './components/artists.jsx';
import { ArtistPage } from './components/artistPage.jsx';

import { removeFromQueue, addToQueue, playNext } from './utils/queue.js';
import pauseImage from './assets/images/pause-button.svg';
import playImage from './assets/images/play-button.svg';
import './styles/container.css';
import './styles/header.css';
import './styles/resDesHeader.css';
import './styles/player.css';

let junkPhrases = [
  '| HiphopKit.com',
  '- SongsLover.com',
  '| NaijaRemix.Com',
];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanTitle(title) {
  let cleaned = title;
  for (let junk of junkPhrases) {
    cleaned = cleaned.replace(new RegExp(escapeRegex(junk), 'gi'), '');
  }
  return cleaned.replace(/\s*[-|]\s*$/, '').trim();
}

function formatTime(seconds) {
  let minutes = Math.floor(seconds / 60);
  let rest = Math.floor(seconds % 60);
  return minutes + ':' + (rest < 10 ? '0' + rest : rest);
}

async function toSongs(rows) {
  return Promise.all(rows.map(async (row) => {
    let { data } = await supabase.storage.from('music').createSignedUrl(row.file_path, 3600);

    let cover = null;
    if (row.cover_path) {
      let { data: coverData, error: coverError } = await supabase.storage.from('music').createSignedUrl(row.cover_path, 3600);
      if (coverError) console.log('Cover failed:', row.cover_path, coverError.message);
      cover = coverData?.signedUrl ?? null;
    }

    return {
      id: row.id,
      title: row.title,
      artist: row.artist,
      album: row.album,
      date: row.date,
      duration: row.duration,
      src: data?.signedUrl,
      cover,
    };
  }));
}

function App() {
  let [session, setSession] = useState(null);
  let [isPlaying, setIsPlaying] = useState(false);
  let [currentIndex, setCurrentIndex] = useState(0);
  let [query, setQuery] = useState('');
  let [queue, setQueue] = useState([]);
  let [songs, setSongs] = useState([]);
  let [position, setPosition] = useState(0);
  let [loading, setLoading] = useState(false);
  let [uploading, setUploading] = useState(false);

  let location = useLocation();
  let onChangePage = location.pathname === '/change-password';

  async function checkPassword() {
    let password = window.prompt('Enter your password to continue:');
    if (!password) return false;

    let { error } = await supabase.auth.signInWithPassword({
      email: session.user.email,
      password,
    });
    if (error) {
      window.alert('Wrong password.');
      return false;
    }
    return true;
  }

  async function changePassword(currentPassword, newPassword) {
    let { error: signInError } = await supabase.auth.signInWithPassword({
      email: session.user.email,
      password: currentPassword,
    });
    if (signInError) return 'Current password is wrong.';

    let { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return error.message;
    return 'Password changed.';
  }

  async function logOut() {
    if (!window.confirm('Are you sure you want to logout')) return;
    if (!(await checkPassword())) return;
    await supabase.auth.signOut();
  }

  async function loadSongs() {
    setLoading(true);
    let { data, error } = await supabase.from('songs').select('*');
    if (error) {
      console.log(error.message);
      setLoading(false);
      return;
    }
    setSongs(await toSongs(data));
    setLoading(false);
  }

  useEffect(function () {
    if (!session) return;
    loadSongs();
    let timer = setInterval(loadSongs, 50 * 60 * 1000);
    return function () {
      clearInterval(timer);
    };
  }, [session]);

  useEffect(function () {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    let { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
    });
    return function () {
      listener.subscription.unsubscribe();
    };
  }, []);

  let song = songs.find((s) => s.id === queue[position]);
  let audioRef = useRef(null);
  let queueNumber = queue.length;
  let loginId = session?.user?.email?.replace('@example.com', '');

   async function uploadSongs(files) {
    setUploading(true);
    for (let file of files) {
      try {
        let { data: userData } = await supabase.auth.getUser();
        let userId = userData.user.id;
        let path = userId + '/' + file.name;

        let { error: uploadError } = await supabase.storage.from('music').upload(path, file);
        if (uploadError) throw uploadError;

        let meta = await parseBlob(file);

        let coverPath = null;
        let picture = meta.common.picture?.[0];
        if (picture) {
          let ext = picture.format.split('/')[1] || 'jpg';
          let coverFile = userId + '/covers/' + file.name.replace(/\.mp3$/i, '') + '.' + ext;
          let coverBlob = new Blob([picture.data], { type: picture.format });
          let { error: coverError } = await supabase.storage.from('music').upload(coverFile, coverBlob);
          if (!coverError) coverPath = coverFile;
        }

        let { error: insertError } = await supabase.from('songs').insert({
          title: cleanTitle(meta.common.title || file.name.replace(/\.mp3$/i, '')),
          artist: meta.common.artist || 'Unknown',
          album: meta.common.album || 'Unknown',
          date: meta.common.year ? String(meta.common.year) : '',
          duration: formatTime(meta.format.duration),
          file_path: path,
          cover_path: coverPath,
        });
        if (insertError) throw insertError;
      } catch (error) {
        console.log('Upload failed for ' + file.name + ':', error.message ?? error);
      }
    }
    await loadSongs();
    setUploading(false);
  }
  async function deleteSong(id) {
    if (!window.confirm('Remove this song from your library?')) return;

    let { data: row, error } = await supabase.from('songs').select('file_path').eq('id', id).single();
    if (error) {
      console.log(error.message);
      return;
    }

    await supabase.storage.from('music').remove([row.file_path]);

    let { error: deleteError } = await supabase.from('songs').delete().eq('id', id);
    if (deleteError) {
      console.log(deleteError.message);
      return;
    }

    setQueue(removeFromQueue(id, queue));
    await loadSongs();
  }

  async function deleteAccount() {
    if (!window.confirm('Delete your account and all your songs? This cannot be undone.')) return;
    if (!(await checkPassword())) return;

    let { data: userData } = await supabase.auth.getUser();
    let userId = userData.user.id;

    let { data: files } = await supabase.storage.from('music').list(userId);
    let paths = (files ?? []).map((file) => userId + '/' + file.name);
    if (paths.length > 0) {
      await supabase.storage.from('music').remove(paths);
    }

    await supabase.from('songs').delete().eq('user_id', userId);

    let { error } = await supabase.functions.invoke('delete-account');
    if (error) {
      console.log('Delete failed:', error.message);
      return;
    }

    await supabase.auth.signOut();
  }

  function selectSong(id) {
    if (id === queue[position]) {
      togglePlay();
    } else {
      setPosition(0);
      setQueue([id]);
      setIsPlaying(true);
    }
  }

  function selectSong2(id) {
    if (id === queue[position]) {
      togglePlay();
    }
    else {
      let i = queue.findIndex((x) => x === id);
      setPosition(i);
      setIsPlaying(true);
    }
  }

  function togglePlay() {
    let audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play()?.catch(() => {});
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }

  function nextSong() {
    if (position < queue.length - 1) {
      setPosition(position + 1);
    } else {
      setIsPlaying(false);
    }
  }

  function prevSong() {
    if (position > 0) {
      setPosition(position - 1);
    }
  }

  function queueNext(id) {
    setQueue(playNext(id, queue, position));
  }

  function queueLast(id) {
    setQueue(addToQueue(id, queue));
  }

  function queueRemove(id) {
    setQueue(removeFromQueue(id, queue));
  }

  let queueSongs = queue.map((id) => songs.find((s) => s.id === id)).filter(Boolean);
  let currentId = queue[position];

  useEffect(function () {
    function handleKey(event) {
      if (event.key === ' ' && event.target.tagName !== 'INPUT') {
        togglePlay();
      }
    }

    window.addEventListener('keydown', handleKey);
    return function () {
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(function () {
    if (audioRef.current) audioRef.current.currentTime = 0;
  }, [position, currentId]);

  useEffect(function () {
    let audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play()?.catch(() => {});
    } else if (!audio.paused) {
      audio.pause();
    }
  }, [currentId, position, isPlaying, song?.src]);

  if (!session) {
    return (
      <Routes>
        <Route path='/create-account' element={<CreateAccount />} />
        <Route path='*' element={<Login />} />
      </Routes>
    );
  }

  function playAlbum(ids) {
    setQueue(ids);
    setPosition(0);
    setIsPlaying(true);
  }

  return (
    <>
      {!onChangePage && (
        <Header
          queueNumber={queueNumber}
          onUpload={uploadSongs}
          loginId={loginId}
          onLogOut={logOut}
          onDelete={deleteAccount}
        />
      )}
      {!onChangePage && loading && <p className='status'>Loading songs...</p>}
      {!onChangePage && uploading && <p className='status'>Uploading songs...</p>}

      <Routes>
        <Route
          path='/'
          element={
            <Container
              songs={songs}
              isPlaying={isPlaying}
              onSelect={selectSong}
              currentIndex={currentIndex}
              query={query}
              setQuery={setQuery}
              onAddToQueue={queueLast}
              onPlayNext={queueNext}
              onRemove={queueRemove}
              onDeleteSong={deleteSong}
              inQueue={false}
              currentId={currentId}
            />
          }
        />

        <Route
          path='/albums'
          element={
            <Albums
              songs={songs}
              onPick={setQuery}/>
          }
        />
        
        <Route
          path='/albums/:albumKey'
          element={
            <AlbumPage
              songs={songs}
              onPlayAll={playAlbum}
              onSelect={selectSong}
              isPlaying={isPlaying}
              currentId={currentId}
            />
          }
        />

        <Route
          path='/artists'
          element={
            <Artists
              songs={songs}
            />
          }
        />

        <Route
          path='/artists/:artistKey'
          element={
            <ArtistPage
              songs={songs}
              onPlayAll={playAlbum}
              onSelect={selectSong}
              isPlaying={isPlaying}
              currentId={currentId}
            />
          }
        />

        <Route
          path='/queue'
          element={
            <Container
              songs={queueSongs}
              isPlaying={isPlaying}
              onSelect={selectSong2}
              currentIndex={currentIndex}
              query={query}
              setQuery={setQuery}
              onAddToQueue={queueLast}
              onPlayNext={queueNext}
              onRemove={queueRemove}
              onDeleteSong={deleteSong}
              inQueue={true}
              currentId={currentId}
            />
          }
        />

        <Route path='/change-password' element={<ChangePassword onChange={changePassword} />} />
        <Route path='/create-account' element={<Navigate to='/' replace />} />
      </Routes>

      {!onChangePage && (
        <Player
          song={song}
          audioRef={audioRef}
          isPlaying={isPlaying}
          onToggle={togglePlay}
          onNext={nextSong}
          onPrev={prevSong}
          onPlayingChange={setIsPlaying}
          canPrev={position > 0}
        />
      )}
    </>
  );
}

export default App;