import { useMemo } from 'react'
import { Link } from 'react-router-dom';
import '../styles/albums.css'

export function Albums({ songs, onPick }) {
  console.log('songs with covers:', songs.filter((s) => s.cover).length, 'of', songs.length);
  let albums = useMemo(() => {
    let map = new Map()

    for (let song of songs) {
      let key = song.album + '|' + song.artist
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: song.album,
          artist: song.artist,
          year: song.date,
          count: 0,
          cover: null,
        })
      }
      let album = map.get(key)
      album.count++
      if (!album.cover && song.cover) {album.cover = song.cover}
      if (!album.year && song.date) album.year = song.date
    }

    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [songs])

  return (
    <div className='albumContainers'>
      <div className='albumGrid'>
        {albums.map((album) => (
          <Link
            key={album.key}
            className='albumCard'
            to={'/albums/' + encodeURIComponent(album.key)}
          >
            {album.cover ? (
              <img src={album.cover} alt='' className='albumCover' />
            ) : (
              <div className='albumCover albumPlaceholder'>
                {album.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className='albumName'>{album.name}</div>
            <div className='albumArtist'>{album.artist}</div>
            <div className='albumMeta'>
              {album.year && <span>{album.year}</span>}
              <span>{album.count} {album.count === 1 ? 'song' : 'songs'}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}