import { useParams } from 'react-router-dom';
import pauseImage from '../assets/images/pause-button.svg';
import playImage from '../assets/images/play-button.svg';
import userIcon from '../assets/images/userIcon.svg';
import '../styles/artistPage.css';
import { artistKeyOf } from './artists';

export function ArtistPage({ songs, onPlayAll, onSelect, isPlaying, currentId }) {
  let { artistKey } = useParams();
  let tracks = songs.filter((s) => artistKeyOf(s) === artistKey);
  let name = tracks[0]?.artist ?? '';
  let albumCount = new Set(tracks.map((s) => s.album)).size;

  return (
    <div className='albumContainers'>
      <div className='albumPage '>
        <div className='albumHero'>
          <img src={userIcon} alt='' className='albumHeroCover artistHeroImage' />

          <div className='albumHeroInfo'>
            <h1 className='albumHeroName'>{name}</h1>
            <p className='albumHeroMeta'>
              {albumCount} {albumCount === 1 ? 'album' : 'albums'} · {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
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
          {tracks.map((song) => (
            <div
              key={song.id}
              className={song.id === currentId ? 'songRow js-song-row playing' : 'songRow js-song-row'}
            >
              <span className='titleCell'>{song.title}</span>
              <button className='playButton js-play-button' onClick={() => onSelect(song.id)}>
                <img
                  className='play'
                  src={song.id === currentId && isPlaying ? pauseImage : playImage}
                  alt=''
                />
              </button>
              <span>{song.duration}</span>
              <span>{song.artist}</span>
              <span>{song.album}</span>
              <span>{song.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}