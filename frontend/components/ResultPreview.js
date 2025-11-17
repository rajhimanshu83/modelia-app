import React from 'react';

export function ResultPreview({ activeGen, generating, setLightboxGen }){
  return (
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
  );
}
