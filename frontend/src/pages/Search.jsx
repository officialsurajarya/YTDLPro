import { useState } from 'react';
import { Search as SearchIcon, Download, Clock, PlayCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

function ResultCard({ result, onDownload }) {
  return (
    <div className="result-card" onClick={() => onDownload(result)}>
      <div className="result-thumb-wrap">
        <img
          className="result-thumb"
          src={result.thumbnail || `https://i.ytimg.com/vi/${result.videoId}/mqdefault.jpg`}
          alt={result.title}
          onError={e => { e.target.src = 'https://via.placeholder.com/320x180/111118/5a5a72?text=No+Thumb'; }}
        />
        {result.duration && (
          <span className="result-duration">{result.duration}</span>
        )}
      </div>
      <div className="result-info">
        <div className="result-title">{result.title}</div>
        <div className="result-channel">
          <PlayCircle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          {result.channel || 'Unknown channel'}
        </div>
      </div>
    </div>
  );
}

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setResults([]);
    try {
      const { data } = await api.get('/search', { params: { q: query } });
      setResults(data.results || []);
      if (!data.results?.length) toast('No results found', { icon: '🔍' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (result) => {
    setDownloading(result.videoId);
    try {
      await api.post('/downloads', {
        url: `https://www.youtube.com/watch?v=${result.videoId}`,
        format: 'mp4',
        quality: '1080p',
      });
      toast.success(`"${result.title}" added to queue!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to queue download');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="animate-up">
      <div className="page-header">
        <h1>Search YouTube</h1>
        <p>Find and download any YouTube video instantly</p>
      </div>

      <form onSubmit={handleSearch} style={{ marginBottom: 28 }}>
        <div className="input-group">
          <SearchIcon size={18} style={{ marginLeft: 16, color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            className="input"
            type="text"
            placeholder="Search for videos, channels, playlists..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ margin: 8, borderRadius: 10 }}>
            {loading ? <span className="spinner" /> : <><SearchIcon size={16} /> Search</>}
          </button>
        </div>
      </form>

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0', gap: 12, color: 'var(--text-muted)', flexDirection: 'column', alignItems: 'center' }}>
          <span className="spinner" style={{ width: 32, height: 32 }} />
          <span style={{ fontSize: 14 }}>Searching YouTube...</span>
        </div>
      )}

      {!loading && results.length === 0 && !query && (
        <div className="empty-state card">
          <SearchIcon size={48} />
          <h3>Search for anything</h3>
          <p>Type a keyword, channel name, or paste a URL in the search box above</p>
        </div>
      )}

      {results.length > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              {results.length} results for <strong style={{ color: 'var(--text-secondary)' }}>"{query}"</strong>
            </p>
          </div>
          <div className="grid-4">
            {results.map(result => (
              <div key={result.videoId} style={{ position: 'relative' }}>
                <ResultCard result={result} onDownload={handleDownload} />
                {downloading === result.videoId && (
                  <div style={{
                    position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)',
                    borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', backdropFilter: 'blur(4px)'
                  }}>
                    <span className="spinner" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
