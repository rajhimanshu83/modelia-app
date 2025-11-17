import React from 'react';

export function UploadForm({ onGenerate, previewSrc, setPreview, setHasLocalImage, promptValue, setPromptValue, canGenerate, generating }) {
  return (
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
        {previewSrc && (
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
  );
}
