import { useState, useEffect } from 'react';
import { ListVideo, Download, Trash2, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function Playlists() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => { fetchPlaylists(); }, []);

  const fetchPlaylists = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/playlists');
      setPlaylists(data.playlists || []);
    } catch {
      toast.error('Failed to load playlists');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setAdding(true);
    try {
      const { data } = await api.post('/playlists', { url });
      setPlaylists(prev => [data.playlist || { _id: Date.now(), title: url, itemsCount: 0 }, ...prev]);
      setUrl('');
      toast.success('Playlist added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add playlist');
    } finally {
      setAdding(false);
    }
  };

  const handleDownloadAll = async (playlist) => {
    try {
      await api.post('/downloads', { url: playlist.url || playlist.playlistId, format: 'mp4', quality: '1080p' });
      toast.success(`Queued all items from "${playlist.title}"`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to queue playlist');
    }
  };

  return (
    <div className="animate-up">
      <div className="page-header">
        <h1>Playlists</h1>
        <p>Save and download entire YouTube playlists</p>
      </div>

      <div className="card" style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Add Playlist URL</h2>
        <form onSubmit={handleAdd}>
          <div className="input-group">
            <input
              className="input"
              type="url"
              placeholder="https://www.youtube.com/playlist?list=..."
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
            <button className="btn btn-primary" type="submit" disabled={adding} style={{ margin: 8, borderRadius: 10 }}>
              {adding ? <span className="spinner" /> : 'Add Playlist'}
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0' }}>
          <span className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : playlists.length === 0 ? (
        <div className="empty-state card">
          <ListVideo size={48} />
          <h3>No playlists saved</h3>
          <p>Paste a YouTube playlist URL above to save and download it</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {playlists.map(pl => (
            <div key={pl._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 'var(--radius-md)',
                background: 'rgba(255,45,85,0.1)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <ListVideo size={22} color="var(--accent-red)" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {pl.title || pl.playlistId}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {pl.itemsCount > 0 ? `${pl.itemsCount} videos` : 'Unknown items'}
                </div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => handleDownloadAll(pl)}>
                <Download size={14} /> Download All
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
