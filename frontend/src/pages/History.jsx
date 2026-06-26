import { useState, useEffect } from 'react';
import { History as HistoryIcon, Download, Trash2, ExternalLink, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchHistory(); }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/history');
      setHistory(data.history || []);
    } catch {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const filtered = history.filter(h =>
    !search || h.title?.toLowerCase().includes(search.toLowerCase())
  );

  const badgeClass = {
    completed: 'badge-success',
    failed: 'badge-error',
    queued: 'badge-muted',
    downloading: 'badge-info',
    processing: 'badge-warning',
    cancelled: 'badge-muted',
  };

  return (
    <div className="animate-up">
      <div className="page-header">
        <h1>Download History</h1>
        <p>All your past downloads in one place</p>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div className="input-group" style={{ flex: 1 }}>
          <Search size={16} style={{ marginLeft: 14, color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            className="input"
            type="text"
            placeholder="Search history..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-secondary" onClick={fetchHistory}>Refresh</button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0' }}>
          <span className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card">
          <HistoryIcon size={48} />
          <h3>{search ? 'No results' : 'No download history'}</h3>
          <p>{search ? `No downloads match "${search}"` : 'Downloads you start will appear here'}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Video</th>
                <th>Format</th>
                <th>Quality</th>
                <th>Size</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {item.thumbnail && (
                        <img src={item.thumbnail} alt="" style={{ width: 64, height: 40, borderRadius: 6, objectFit: 'cover' }} />
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.title || item.url}
                        </div>
                        {item.durationFormatted && (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.durationFormatted}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-muted">{(item.format || '—').toUpperCase()}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{item.quality || '—'}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{item.fileSizeFormatted || '—'}</td>
                  <td>
                    <span className={`badge ${badgeClass[item.status] || 'badge-muted'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {item.downloadUrl && (
                        <a href={item.downloadUrl} target="_blank" rel="noreferrer">
                          <button className="btn btn-ghost btn-sm"><Download size={14} /></button>
                        </a>
                      )}
                      {item.url && (
                        <a href={item.url} target="_blank" rel="noreferrer">
                          <button className="btn btn-ghost btn-sm"><ExternalLink size={14} /></button>
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
