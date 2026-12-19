import { useEffect, useRef } from 'react';
export default function Preview({ popup, close }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (popup) dialog.current?.showModal();
  }, [popup]);
  return (
    <dialog
      ref={dialog}
      className="folio-dialog"
      onClose={close}
      aria-label={popup?.title}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      {popup && (
        <div>
          <button className="x" aria-label="Close" onClick={() => dialog.current.close()}>
            ×
          </button>
          <img src={popup.src} alt={popup.title} />
          <p>{popup.tag}</p>
          <h2>{popup.title}</h2>
          <p>{popup.description}</p>
        </div>
      )}
    </dialog>
  );
}
