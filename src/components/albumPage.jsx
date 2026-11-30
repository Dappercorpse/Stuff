import { useParams } from 'react-router-dom';
import pauseImage from '../assets/images/pause-button.svg';
import playImage from '../assets/images/play-button.svg';
import '../styles/albumPage.css';

export function AlbumPage({ songs, onPlayAll, onSelect, isPlaying, currentId }) {
  let { albumKey } = useParams();

  let cut = albumKey.indexOf('|');
  let name = albumKey.slice(0, cut);
  let artist = albumKey.slice(cut + 1);

  let tracks = songs.filter((s) => s.album === name && s.artist === artist);
  let cover = tracks.find((s) => s.cover)?.cover ?? null;

  return (
  <div className='albumContainers'>
    <div className='albumPage'>
      <div className='albumHero'>
        {cover ? (
          <img src={cover} alt='' className='albumHeroCover' />
        ) : (
          <div className='albumHeroCover albumHeroPlaceholder'>
            {name.charAt(0).toUpperCase()}
          </div>
        )}

        <div className='albumHeroInfo'>
          <h1 className='albumHeroName'>{name}</h1>
          <p className='albumHeroArtist'>{artist}</p>
          <p className='albumHeroMeta'>
            {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
          </p>
          <div className='albumHeroButtons'>
            <button
              className='albumButton primary'
              onClick={() => onPlayAll(tracks.map((s) => s.id))}
            >
              Play all
            </button>
          </div>
        </div>
      </div>

      <div className='albumRows'>
        {tracks.map((song, index) => (
          <div
            key={song.id}
            className={song.id === currentId ? 'albumRow playing' : 'albumRow'}
          >
            <span className='albumTrackNumber'>{index + 1}</span>
            <button className='albumPlay' onClick={() => onSelect(song.id)}>
              <img
                className='play'
                src={song.id === currentId && isPlaying ? pauseImage : playImage}
                alt=''
              />
            </button>
            <span className='albumTitle'>{song.title}</span>
            <span className='albumArtistCell'>{song.artist}</span>
            <span className='albumDate'>{song.date}</span>
            <span className='albumDuration'>{song.duration}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
  );
}