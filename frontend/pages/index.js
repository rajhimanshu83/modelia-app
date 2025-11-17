import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { StatusBanner } from '../components/StatusBanner';
import { Modal } from '../components/Modal';
import { jsonRequest } from '../utils/api';

export default function Home(){
  const [token, setToken] = useState(null);
  const [status, setStatus] = useState({ message: '', kind: 'info' });
  const [gens, setGens] = useState([]);
  const [activeGen, setActiveGen] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [preview, setPreview] = useState(null);
  const [promptValue, setPromptValue] = useState('');
  const [generating, setGenerating] = useState(false);
  const [loadingGens, setLoadingGens] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [lightboxGen, setLightboxGen] = useState(null);
  const [pendingContextGen, setPendingContextGen] = useState(null);
  const [hasLocalImage, setHasLocalImage] = useState(false);

  useEffect(()=>{
    setMounted(true);
    const t = localStorage.getItem('token');
    if (t) {
      setToken(t);
      setActiveGen(null);
      setPreview(null);
      setPromptValue('');
      loadRecent(t);
    }
  }, []);

  function saveToken(t){
    localStorage.setItem('token', t);
    setToken(t);
  }

  async function register(e){
    e.preventDefault();
    setAuthError('');

    const f = Object.fromEntries(new FormData(e.target));
    const email = (f.email || '').toString().trim();
    const password = (f.password || '').toString();
    if (!email || !email.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }

    setAuthLoading(true);
    setStatus({ message: 'Creating your account…', kind: 'info' });
    try{
      const b = await jsonRequest('/api/auth/register', {
        method: 'POST',
        body: f,
      });
      saveToken(b.token);
      setStatus({ message: 'Registered and logged in. Welcome to Modelia Studio.', kind: 'success' });
      setActiveGen(null);
      setPreview(null);
      setPromptValue('');
      loadRecent(b.token);
    }catch(err){
      let msg = 'We could not reach the server while registering. Please check your connection and try again.';
      const code = err && err.code;
      const raw = err && err.payload && err.payload.error;
      if (code === 'email_already_used' || raw === 'email_already_used') {
        msg = 'An account with this email already exists. Try logging in instead.';
      } else if (err && err.message) {
        msg = err.message;
      }
      setAuthError(msg);
      setStatus({ message: msg, kind: 'error' });
    }
    finally{ setAuthLoading(false); }
  }

  async function login(e){
    e.preventDefault();
    setAuthError('');

    const f = Object.fromEntries(new FormData(e.target));
    const email = (f.email || '').toString().trim();
    const password = (f.password || '').toString();
    if (!email || !email.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setAuthError('Please enter your password.');
      return;
    }

    setAuthLoading(true);
    setStatus({ message: 'Logging you in…', kind: 'info' });
    try{
      const b = await jsonRequest('/api/auth/login', {
        method: 'POST',
        body: f,
      });
      saveToken(b.token);
      setStatus({ message: 'Logged in. Welcome back!', kind: 'success' });
      setActiveGen(null);
      setPreview(null);
      setPromptValue('');
      loadRecent(b.token);
    }catch(err){
      let msg = 'We could not reach the server while logging you in. Please check your connection and try again.';
      const code = err && err.code;
      const raw = err && err.payload && err.payload.error;
      if (code === 'invalid_credentials' || raw === 'invalid_credentials') {
        msg = 'We could not match that email and password. Double‑check your details and try again.';
      } else if (err && err.message) {
        msg = err.message;
      }
      setAuthError(msg);
      setStatus({ message: msg, kind: 'error' });
    }
    finally{ setAuthLoading(false); }
  }

  async function onGenerate(e){
    e.preventDefault();
    if (!hasLocalImage || !promptValue.trim()) {
      setStatus({ message: 'Please choose an image and enter a prompt before generating.', kind: 'error' });
      return;
    }
    setStatus({ message: 'Uploading your image and generating a result…', kind: 'info' });
    setGenerating(true);
    const form = new FormData(e.target);
    try{
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${apiUrl}/api/generate`, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token },
        body: form,
      });
      const b = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          setStatus({ message: 'Your session has expired. Please log in again.', kind: 'error' });
          return;
        }
        if (res.status === 502 && b.error) {
          setStatus({
            message: `${b.error} This is a simulated failure to mimic a flaky external API. Please try again.`,
            kind: 'error',
          });
          return;
        }
        setStatus({ message: b.error || 'Generation failed. Please try again.', kind: 'error' });
        return;
      }
      setStatus({ message: 'Generation succeeded. Your result is ready.', kind: 'success' });
      if (b.generation) {
        setActiveGen(b.generation);
        setPromptValue(b.generation.prompt || '');
        if (b.generation.input_image) {
          setPreview(b.generation.input_image);
        }
      }
      loadRecent();
      e.target.reset();
    }catch(err){
      const code = err && err.code;
      let message = 'We could not reach the server while generating. Please check your connection and try again.';
      if (code === 'invalid_image') {
        message = 'Your image must be a JPEG or PNG under 5MB. Please try a different file.';
      } else if (err && err.message) {
        message = err.message;
      }
      setStatus({
        message,
        kind: 'error',
      });
    }
    finally{ setGenerating(false); }
  }

  async function loadRecent(currentToken){
    const authToken = currentToken || token;
    if (!authToken) return;
    setGens([]);
    setLoadingGens(true);
    try{
      const b = await jsonRequest('/api/generations', {
        method: 'GET',
        token: authToken,
      });
      setGens(b.generations || []);
    }catch(err){
      if (err.status === 401) {
        setStatus({ message: 'Your session has expired. Please log in again.', kind: 'error' });
      } else {
        setStatus({ message: err.message || 'Failed to load recent generations.', kind: 'error' });
      }
    } finally {
      setLoadingGens(false);
    }
  }

  const isLoggedIn = mounted && !!token;
  const canGenerate = isLoggedIn && hasLocalImage && !!promptValue.trim() && !generating;

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setGens([]);
    setStatus({ message: 'Logged out.', kind: 'info' });
  };

  // Build a safe preview URL:
  // - Blob/object URLs and absolute URLs are used as-is
  // - Backend-served uploads begin with `/uploads/` and must be prefixed
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const previewSrc = preview
    ? (typeof preview === 'string' && preview.startsWith('/uploads/') ? `${apiBase}${preview}` : preview)
    : null;

  return (
    <Layout isLoggedIn={isLoggedIn} onLogout={handleLogout}>
      <StatusBanner status={status} />

      <main className="app-main">
        {!isLoggedIn ? (
          <section className="auth-layout">
            <div className="card auth-card">
              <div className="card-header">
                <h1 className="card-title">Welcome to Modelia Studio</h1>
                <p className="card-subtitle">Create an account to save and revisit your generations.</p>
              </div>
              <form onSubmit={authMode === 'register' ? register : login} className="auth-form">
                <label className="form-label">
                  Email
                  <input
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    className="form-input"
                  />
                </label>
                <label className="form-label">
                  Password
                  <input
                    name="password"
                    placeholder="At least 8 characters"
                    type="password"
                    required
                    className="form-input"
                  />
                </label>
                <p className="form-helper">
                  {authMode === 'register'
                    ? 'Use a password you are comfortable using for this demo.'
                    : 'Enter the email and password you registered with.'}
                </p>
                <div className="auth-actions">
                  <button type="submit" className="btn-primary" disabled={authLoading}>
                    {authLoading && <span className="btn-spinner" aria-hidden="true" />}
                    <span>{authLoading ? (authMode === 'register' ? 'Creating account…' : 'Logging in…') : (authMode === 'register' ? 'Register' : 'Login')}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-ghost auth-switch"
                    disabled={authLoading}
                    onClick={()=>{ setAuthMode(authMode === 'register' ? 'login' : 'register'); setAuthError(''); }}
                  >
                    {authMode === 'register' ? 'Switch to Login' : 'Switch to Register'}
                  </button>
                </div>
                {authError && <div className="auth-error" role="alert">{authError}</div>}
              </form>
            </div>

            <aside className="card sidebar-card">
              <h2 className="card-title">What you can do</h2>
              <p className="card-subtitle">Modelia Studio simulates a fashion image generation workflow.</p>
              <ul className="feature-list">
                <li>
                  <span className="feature-label">1</span>
                  <div>
                    <div className="feature-title">Create your account</div>
                    <div className="feature-text">Log in so we can keep your last few generations handy.</div>
                  </div>
                </li>
                <li>
                  <span className="feature-label">2</span>
                  <div>
                    <div className="feature-title">Upload a photo</div>
                    <div className="feature-text">A portrait or product shot works best for this demo.</div>
                  </div>
                </li>
                <li>
                  <span className="feature-label">3</span>
                  <div>
                    <div className="feature-title">Describe the style</div>
                    <div className="feature-text">Add a short prompt describing the outfit or vibe you want.</div>
                  </div>
                </li>
              </ul>
            </aside>
          </section>
        ) : (
          <section className="studio-layout">
            <div className="studio-main">
              <section className="card upload-card">
                <div className="card-header between">
                  <div>
                    <h2 className="card-title">Upload your image</h2>
                    <p className="card-subtitle">Use a photo and prompt to simulate a new styled result.</p>
                  </div>
                </div>
                <div className="upload-grid">
                  <div className="upload-column">
                    <div className="upload-box">
                      <div className="upload-box-header">
                        <div className="text-base font-semibold">Source image</div>
                        <div className="upload-hint">Drop an image or click to browse from your computer.</div>
                      </div>
                      <form onSubmit={onGenerate} encType="multipart/form-data" className="upload-form">
                        <label htmlFor="imageInput" className="upload-dropzone">
                          <span className="upload-dropzone-label">Click to choose an image</span>
                          <span className="upload-dropzone-subtitle">PNG or JPG. A portrait photo works best.</span>
                        </label>
                        <input
                          id="imageInput"
                          type="file"
                          name="image"
                          accept="image/*"
                          required
                          className="sr-only"
                          onChange={(ev)=>{
                            const f = ev.target.files && ev.target.files[0];
                            if (!f) {
                              setPreview(null);
                              setHasLocalImage(false);
                              return;
                            }
                            const url = URL.createObjectURL(f);
                            setPreview(url);
                            setHasLocalImage(true);
                          }}
                        />
                        {preview && (
                          <div className="upload-inline-preview">
                            <img src={previewSrc} alt="preview" />
                          </div>
                        )}
                        <label className="form-label mt-2">
                          Prompt
                          <input
                            name="prompt"
                            placeholder="e.g. summer dress, retro jacket, streetwear hoodie"
                            required
                            className="form-input"
                            value={promptValue}
                            onChange={(e)=>setPromptValue(e.target.value)}
                          />
                        </label>
                        <div className="upload-actions">
                          <button type="submit" className="btn-primary" disabled={!canGenerate}>
                            {generating && <span className="btn-spinner" aria-hidden="true" />}
                            <span>{generating ? 'Generating…' : 'Generate'}</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  <div className="preview-column">
                    <div className="preview-card">
                      <h3 className="preview-title">Result preview</h3>
                      <div className="preview-area">
                        {generating ? (
                          <div className="preview-loader">
                            <div className="preview-loader-orbit">
                              <div className="preview-loader-core" />
                            </div>
                            <p className="preview-loader-text">Simulating Modelia generation…</p>
                          </div>
                        ) : activeGen ? (
                          <img
                            src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}${activeGen.result_image}`}
                            alt="latest result"
                            style={{ maxHeight: '100%', maxWidth: '100%', borderRadius:12 }}
                          />
                        ) : (
                          <div className="preview-placeholder">Generated image will appear here.</div>
                        )}
                      </div>
                      <div className="preview-actions">
                        {activeGen && !generating && (
                          <>
                            <button
                              type="button"
                              className="btn-ghost btn-ghost-small"
                              onClick={()=>setLightboxGen(activeGen)}
                            >
                              View full screen
                            </button>
                            <a
                              href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}${activeGen.result_image}`}
                              download
                              className="btn-ghost btn-ghost-small"
                            >
                              Download
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="card history-card">
                <div className="card-header">
                  <h2 className="card-title">Your recent generations</h2>
                  <p className="card-subtitle">We keep the last 5 results for this account.</p>
                </div>
                <div className="history-list">
                  {loadingGens && (
                    <>
                      <div className="history-skeleton" />
                      <div className="history-skeleton" />
                    </>
                  )}
                  {!loadingGens && gens.length === 0 && (
                    <div className="history-empty">No generations yet. Try uploading a photo and prompt above.</div>
                  )}
                  {!loadingGens && gens.map(g => (
                    <div
                      key={g.id}
                      className="history-item"
                      role="button"
                      tabIndex={0}
                      onClick={()=>{
                        setPendingContextGen(g);
                      }}
                      onKeyDown={(ev)=>{
                        if (ev.key === 'Enter' || ev.key === ' ') {
                          ev.preventDefault();
                          setPendingContextGen(g);
                        }
                      }}
                    >
                      <img src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}${g.result_image}`} alt="result" className="history-thumb" />
                      <div className="history-text">
                        <div className="history-prompt">{g.prompt}</div>
                        <div className="history-meta">{new Date(g.created_at).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="card sidebar-card">
              <h2 className="card-title">Editor</h2>
              <p className="card-subtitle">A quick guide to getting nice looking demo results.</p>
              <ol className="steps-list">
                <li>
                  <span className="feature-label">1</span>
                  <div>
                    <div className="feature-title">Upload your photo</div>
                    <div className="feature-text">Portraits with clear lighting tend to look best.</div>
                  </div>
                </li>
                <li>
                  <span className="feature-label">2</span>
                  <div>
                    <div className="feature-title">Describe the style</div>
                    <div className="feature-text">Keep it short and punchy – think "vintage blazer" or "streetwear hoodie".</div>
                  </div>
                </li>
                <li>
                  <span className="feature-label">3</span>
                  <div>
                    <div className="feature-title">Generate</div>
                    <div className="feature-text">We simulate the result and store it with your last five generations.</div>
                  </div>
                </li>
              </ol>
            </aside>
          </section>
        )}
      </main>

      {lightboxGen && (
        <Modal title="Generated result" onClose={()=>setLightboxGen(null)}>
          <img src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}${lightboxGen.result_image}`} alt="Full screen result" className="modal-image" />
        </Modal>
      )}

      {pendingContextGen && (
        <Modal
          title="Load this generation?"
          onClose={()=>setPendingContextGen(null)}
          actions={(
            <>
              <button
                type="button"
                className="btn-ghost btn-ghost-small"
                onClick={()=>setPendingContextGen(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary btn-ghost-small"
                onClick={() => {
                  const g = pendingContextGen;
                  setActiveGen(g);
                  setPromptValue(g.prompt || '');
                  if (g.input_image) {
                    setPreview(g.input_image);
                    setHasLocalImage(true);
                  }
                  setPendingContextGen(null);
                }}
              >
                Use in editor
              </button>
            </>
          )}
        >
          <p className="modal-text">
            Do you want to load this generation into the editor so you can adjust the prompt and
            regenerate?
          </p>
        </Modal>
      )}
    </Layout>
  );
}
