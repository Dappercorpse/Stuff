import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import artistImg from '../assets/images/userIcon.svg';
import '../styles/artists.css';

export function artistKeyOf(song){
  return song.artist;
}

export function Artists({songs}){
  let artists = useMemo(() => {
    let map = new Map();
    for (let song of songs){
      let key=artistKeyOf(song);
      if(!map.has(key)){
        map.set(key, {
          key,
          name: song.artist,
          count: 0,
        });
      }
      let artist=map.get(key);
      artist.count++;
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [songs]);
  

  return (
    <div className='albumContainers'>
      <div className='artistGrid'>
        {artists.map((artist) => (
          <Link
            key={artist.key}
            className='artistCard'
            to={`/artists/${encodeURIComponent(artist.key)}`}
          >
            <img src={artistImg} alt='' className='artistImage artistPlaceholder' />
            <div className='artistName'>{artist.name}</div>
            <div className='artistMeta'>
              {artist.count} {artist.count === 1 ? 'song' : 'songs'}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
