import { useState, useRef } from 'react'
import DemoModeToggle from './DemoModeToggle'

export default function UploadScreen({ onUpload, onDemoMode, isLoading, error }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [demoOn, setDemoOn] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  // Ref to the hidden file input so we can trigger it from the visible dropzone
  const fileInputRef = useRef(null)

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (file) setSelectedFile(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) setSelectedFile(file)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (demoOn) { onDemoMode(); return }
    if (selectedFile) onUpload(selectedFile)
  }

  const canSubmit = demoOn || selectedFile != null

  return (
    <div className="upload-page">
      <div className="upload-card">
        <DemoModeToggle isOn={demoOn} onToggle={() => setDemoOn(prev => !prev)} />

        <div className="upload-card__header">
          <h1 className="upload-card__title">Transaction Categorizer</h1>
          <p className="upload-card__tagline">
            Upload your bank CSV. Get an instant financial breakdown.
          </p>
        </div>

        <div className="upload-card__privacy">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Your data never leaves your session. Nothing is stored or saved.
        </div>

        <form onSubmit={handleSubmit}>
          {!demoOn ? (
            <>
              <div
                className={`dropzone ${isDragging ? 'dropzone--active' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <svg className="dropzone__icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                {selectedFile
                  ? <span className="dropzone__filename">{selectedFile.name}</span>
                  : <span>Drop your bank CSV here or click to browse</span>
                }
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              <p className="upload-card__formats">
                Works with Chase, Bank of America, Wells Fargo, and most major bank CSV exports
              </p>
            </>
          ) : (
            <div className="dropzone" style={{ opacity: 0.4, cursor: 'default', marginBottom: 20 }}>
              <span>Demo Mode — sample data will be loaded</span>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary upload-card__submit"
            disabled={!canSubmit || isLoading}
          >
            {isLoading ? (
              <><span className="spinner" /> Processing…</>
            ) : demoOn ? (
              'Load Demo Data'
            ) : (
              'Upload & Analyze'
            )}
          </button>
        </form>

        {error && <div className="upload-card__error">{error}</div>}
      </div>
    </div>
  )
}
