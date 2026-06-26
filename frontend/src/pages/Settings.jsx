import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Video, Music, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const FORMATS = ['mp4', 'webm', 'mkv'];
const AUDIO_FORMATS = ['mp3', 'aac', 'wav', 'flac', 'ogg'];
const QUALITIES = ['4K (2160p)', '1440p', '1080p', '720p', '480p', '360p'];
const AUDIO_QUALITIES = ['320kbps', '256kbps', '192kbps', '128kbps', '96kbps'];

export default function Settings() {
  const [settings, setSettings] = useState({
    maxConcurrentDownloads: 3,
    defaultFormat: 'mp4',
    defaultQuality: '1080p',
    defaultAudioFormat: 'mp3',
    defaultAudioQuality: '192kbps',
    analyticsEnabled: true,
    downloadSpeedLimit: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/settings');
      if (data.settings) setSettings(prev => ({ ...prev, ...data.settings }));
    } catch {}
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/settings', settings);
      toast.success('Settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const set = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0' }}>
      <span className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  );

  return (
    <div className="animate-up">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Customize your download preferences</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640 }}>

        {/* Download Preferences */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, background: 'rgba(255,45,85,0.1)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Video size={18} color="var(--accent-red)" />
            </div>
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Video Defaults</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="input-wrap">
              <label className="input-label">Default Format</label>
              <select className="select" value={settings.defaultFormat} onChange={e => set('defaultFormat', e.target.value)}>
                {FORMATS.map(f => <option key={f} value={f}>{f.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="input-wrap">
              <label className="input-label">Default Quality</label>
              <select className="select" value={settings.defaultQuality} onChange={e => set('defaultQuality', e.target.value)}>
                {QUALITIES.map(q => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Audio Preferences */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, background: 'rgba(124,58,237,0.1)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Music size={18} color="var(--accent-purple-light)" />
            </div>
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Audio Defaults</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="input-wrap">
              <label className="input-label">Default Audio Format</label>
              <select className="select" value={settings.defaultAudioFormat} onChange={e => set('defaultAudioFormat', e.target.value)}>
                {AUDIO_FORMATS.map(f => <option key={f} value={f}>{f.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="input-wrap">
              <label className="input-label">Default Audio Quality</label>
              <select className="select" value={settings.defaultAudioQuality} onChange={e => set('defaultAudioQuality', e.target.value)}>
                {AUDIO_QUALITIES.map(q => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Performance */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, background: 'rgba(251,191,36,0.1)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} color="#fbbf24" />
            </div>
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Performance</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="input-wrap">
              <label className="input-label">Max Concurrent Downloads</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 5, 10].map(n => (
                  <button
                    key={n}
                    type="button"
                    className={`format-btn${settings.maxConcurrentDownloads === n ? ' selected' : ''}`}
                    onClick={() => set('maxConcurrentDownloads', n)}
                  >{n}</button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>Analytics</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Help improve YTDLPro by sharing anonymous usage data</div>
              </div>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={settings.analyticsEnabled}
                  onChange={e => set('analyticsEnabled', e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>
        </div>

        <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving} style={{ alignSelf: 'flex-start', paddingInline: 32 }}>
          {saving ? <span className="spinner" /> : <><Save size={16} /> Save Settings</>}
        </button>
      </div>
    </div>
  );
}
