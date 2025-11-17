import React from 'react';

export function HistoryList({ gens, loadingGens, setPendingContextGen }){
  return (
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
  );
}
