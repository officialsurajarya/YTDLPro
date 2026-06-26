import { useState, useEffect, useRef } from 'react';
import { Download, Link2, X, CheckCircle, AlertCircle, Clock, Loader, Music, Video, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { io } from 'socket.io-client';

const FORMATS = [
  { id: 'mp4', label: 'MP4', type: 'video', icon: '🎬' },
  { id: 'mp3', label: 'MP3', type: 'audio', icon: '🎵' },
  { id: 'webm', label: 'WebM', type: 'video', icon: '📹' },
  { id: 'wav', label: 'WAV', type: 'audio', icon: '🎼' },
];

const QUALITIES = ['4K (2160p)', '1440p', '1080p', '720p', '480p', '360p', '240p'];

function StatusIcon({ status }) {
  if (status === 'completed') return <CheckCircle size={16} color="var(--accent-green, #4ade80)" />;
  if (status === 'failed') return <AlertCircle size={16} color="var(--accent-red)" />;
  if (status === 'queued') return <Clock size={16} color="var(--text-muted)" />;
  return <Loader size={16} color="var(--accent-purple-light)" style={{ animation: 'spin 1s linear infinite' }} />;
}

function DownloadItem({ item }) {
  const statusLabel = { queued: 'Queued', fetching: 'Fetching', downloading: 'Downloading', processing: 'Processing', completed: 'Done', failed: 'Failed', cancelled: 'Cancelled' };
  const badgeClass = { completed: 'badge-success', failed: 'badge-error', queued: 'badge-muted', fetching: 'badge-info', downloading: 'badge-info', processing: 'badge-warning' };

  return (
    <div className="download-card">
      {item.thumbnail
        ? <img className="download-thumb" src={item.thumbnail} alt={item.title} />
        : <div className="download-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.04)' }}>
            <Video size={24} color="var(--text-muted)" />
          </div>
      }
      <div className="download-info">
        <div className="download-title">{item.title || item.url}</div>
        <div className="download-meta">
          <span className={`badge ${badgeClass[item.status] || 'badge-muted'}`}>
            <StatusIcon status={item.status} />
            {statusLabel[item.status] || item.status}
          </span>
          {item.format && <span>{item.format.toUpperCase()}</span>}
          {item.quality && <span>{item.quality}</span>}
          {item.fileSizeFormatted && <span>{item.fileSizeFormatted}</span>}
        </div>
        {['downloading', 'processing', 'fetching'].includes(item.status) && (
          <div style={{ marginTop: 8 }}>
            <div className="progress-bar-wrap">
              <div className="progress-bar" style={{ width: `${item.progress || 0}%` }} />
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'flex', justifyContent: 'space-between' }}>
              <span>{item.progress || 0}%</span>
              {item.speed && <span>{item.speed}</span>}
              {item.eta && <span>ETA {item.eta}</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [url, setUrl] = useState('');
  const [format, setFormat] = useState('mp4');
  const [quality, setQuality] = useState('1080p');
  const [loading, setLoading] = useState(false);
  const [downloads, setDownloads] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    fetchDownloads();

    // Connect socket for live progress updates
    socketRef.current = io({ path: '/socket.io' });
    socketRef.current.on('download:progress', (data) => {
      setDownloads(prev => prev.map(d => d._id === data._id ? { ...d, ...data } : d));
    });
    socketRef.current.on('download:complete', (data) => {
      setDownloads(prev => prev.map(d => d._id === data._id ? { ...d, ...data } : d));
      toast.success('Download complete! 🎉');
    });
    socketRef.current.on('download:error', (data) => {
      setDownloads(prev => prev.map(d => d._id === data._id ? { ...d, ...data } : d));
      toast.error('Download failed');
    });

    return () => socketRef.current?.disconnect();
  }, []);

  const fetchDownloads = async () => {
    try {
      const { data } = await api.get('/downloads');
      setDownloads(data.downloads || []);
    } catch {}
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch {
      toast.error('Clipboard access denied');
    }
  };

  const handleDownload = async (e) => {
    e.preventDefault();
    if (!url.trim()) { toast.error('Please enter a YouTube URL'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/downloads', { url, format, quality });
      const newItem = data.download || { _id: Date.now(), url, format, quality, status: 'queued', progress: 0 };
      setDownloads(prev => [newItem, ...prev]);
      setUrl('');
      toast.success('Added to download queue!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start download');
    } finally {
      setLoading(false);
    }
  };

  const activeCount = downloads.filter(d => ['queued', 'fetching', 'downloading', 'processing'].includes(d.status)).length;
  const completedCount = downloads.filter(d => d.status === 'completed').length;

  return (
    <div className="animate-up">
      <div className="page-header">
        <h1>YouTube Downloader</h1>
        <p>Download videos and audio from YouTube in any format</p>
      </div>

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Downloads', value: downloads.length, color: '#a78bfa', bg: 'rgba(124,58,237,0.1)' },
          { label: 'Active', value: activeCount, color: '#fbbf24', bg: 'rgba(251,191,36,0.1)' },
          { label: 'Completed', value: completedCount, color: '#4ade80', bg: 'rgba(74,222,128,0.1)' },
          { label: 'Failed', value: downloads.filter(d => d.status === 'failed').length, color: '#ff2d55', bg: 'rgba(255,45,85,0.1)' },
        ].map(stat => (
          <div key={stat.label} className="stat-card">
            <div className="stat-icon" style={{ background: stat.bg }}>
              <Download size={20} color={stat.color} />
            </div>
            <div>
              <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Downloader Card */}
      <div className="card" style={{ marginBottom: 28, boxShadow: 'var(--shadow-glow)' }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>
          <Link2 size={18} style={{ verticalAlign: 'middle', marginRight: 8, color: 'var(--accent-red)' }} />
          Paste a YouTube URL
        </h2>

        <form onSubmit={handleDownload}>
          <div className="input-group" style={{ marginBottom: 20 }}>
            <input
              className="input"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
            {url && (
              <button type="button" className="btn btn-ghost btn-sm" style={{ margin: 6, borderRadius: 8 }} onClick={() => setUrl('')}>
                <X size={14} />
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" style={{ margin: 6, borderRadius: 8 }} onClick={handlePaste}>
              Paste
            </button>
          </div>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="input-wrap" style={{ flex: 1, minWidth: 160 }}>
              <label className="input-label">Format</label>
              <div className="format-grid">
                {FORMATS.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    className={`format-btn${format === f.id ? ' selected' : ''}`}
                    onClick={() => setFormat(f.id)}
                  >
                    {f.icon} {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-wrap" style={{ minWidth: 140 }}>
              <label className="input-label">Quality</label>
              <select className="select" value={quality} onChange={e => setQuality(e.target.value)}>
                {QUALITIES.map(q => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>

            <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ paddingInline: 32 }}>
              {loading ? <span className="spinner" /> : <><Download size={18} /> Download</>}
            </button>
          </div>
        </form>
      </div>

      {/* Downloads List */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>
            Queue & Recent Downloads
          </h2>
          {downloads.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={fetchDownloads}>
              Refresh
            </button>
          )}
        </div>

        {downloads.length === 0 ? (
          <div className="empty-state card">
            <Download size={48} />
            <h3>No downloads yet</h3>
            <p>Paste a YouTube URL above and hit Download to get started</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {downloads.map(item => (
              <DownloadItem key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
