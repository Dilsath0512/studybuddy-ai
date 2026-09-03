/**
 * FileUpload.js
 * Drag-and-drop + click-to-browse upload zone.
 * Uses lucide-react icons — no emojis.
 */

'use client';

import { useState, useRef, useCallback } from 'react';
import { UploadCloud, FileText, AlertCircle, CheckCircle } from 'lucide-react';

const ALLOWED_TYPES = ['.pdf', '.docx', '.txt'];
const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

export default function FileUpload({ onUploadStart, onUploadComplete, onError, isLoading }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const inputRef = useRef(null);

  const validateFile = (file) => {
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_TYPES.includes(ext)) {
      return `Unsupported file type. Please upload a PDF, DOCX, or TXT file.`;
    }
    if (file.size > MAX_SIZE_BYTES) {
      return `File exceeds the ${MAX_SIZE_MB} MB limit.`;
    }
    return null;
  };

  const uploadFile = useCallback(async (file) => {
    const err = validateFile(file);
    if (err) { onError(err); return; }

    setSelectedFile(file);
    setUploadProgress(0);
    onUploadStart(file.name);

    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100));
    });
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.success) {
          onUploadComplete(data);
        } else {
          onError(data.error || 'Upload failed. Please try again.');
        }
      } catch {
        onError('Received an invalid response from the server.');
      }
    };
    xhr.onerror = () => onError('Network error. Check your connection and try again.');
    xhr.open('POST', '/api/process');
    xhr.send(formData);
  }, [onUploadStart, onUploadComplete, onError]);

  const handleDragOver  = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop      = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };
  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
    e.target.value = '';
  };

  /* ── Styles ── */
  const zoneStyle = {
    border: `1.5px dashed ${isDragging ? 'var(--accent)' : 'var(--border-hover)'}`,
    borderRadius: '12px',
    padding: '40px 32px',
    textAlign: 'center',
    cursor: isLoading ? 'default' : 'pointer',
    backgroundColor: isDragging ? 'var(--accent-dim)' : 'var(--surface)',
    transition: 'border-color 0.2s, background-color 0.2s',
    opacity: isLoading ? 0.7 : 1,
  };

  return (
    <div>
      <div
        style={zoneStyle}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isLoading && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          style={{ display: 'none' }}
          onChange={handleChange}
          disabled={isLoading}
        />

        {/* Icon */}
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
          }}
        >
          <UploadCloud
            size={28}
            strokeWidth={1.5}
            color={isDragging ? 'var(--accent)' : 'var(--text-muted)'}
            style={{ transition: 'color 0.2s' }}
          />
        </div>

        {/* Copy */}
        <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
          {isLoading
            ? uploadProgress < 100 ? 'Uploading...' : 'Analysing with AI...'
            : isDragging ? 'Drop to upload'
            : 'Drop your notes here'}
        </p>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
          {isLoading ? '' : (
            <>or{' '}
              <span style={{ color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                browse files
              </span>
            </>
          )}
        </p>

        {/* File type badges */}
        {!isLoading && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {ALLOWED_TYPES.map((t) => (
              <span
                key={t}
                style={{
                  padding: '3px 10px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 500,
                  letterSpacing: '0.04em',
                  border: '1px solid var(--border)',
                  color: 'var(--text-subtle)',
                  backgroundColor: 'var(--bg)',
                  fontFamily: 'monospace',
                }}
              >
                {t.toUpperCase()}
              </span>
            ))}
            <span style={{
              padding: '3px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 500,
              border: '1px solid var(--border)', color: 'var(--text-subtle)', backgroundColor: 'var(--bg)',
            }}>
              max {MAX_SIZE_MB} MB
            </span>
          </div>
        )}

        {/* Progress bar */}
        {isLoading && (
          <div style={{ marginTop: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <span>{uploadProgress < 100 ? `Uploading ${selectedFile?.name}` : 'Running AI analysis...'}</span>
              <span style={{ color: 'var(--accent)' }}>{uploadProgress < 100 ? `${uploadProgress}%` : '...'}</span>
            </div>
            <div style={{ height: '3px', backgroundColor: 'var(--border)', borderRadius: '9999px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${uploadProgress < 100 ? uploadProgress : 100}%`,
                backgroundColor: 'var(--accent)',
                borderRadius: '9999px',
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>
        )}
      </div>

      {/* Selected file confirmation */}
      {selectedFile && !isLoading && (
        <div style={{
          marginTop: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 14px',
          borderRadius: '8px',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          backgroundColor: 'rgba(16, 185, 129, 0.06)',
        }}>
          <CheckCircle size={15} strokeWidth={2} color="var(--success)" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {selectedFile.name}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--success)', fontWeight: 500 }}>Processed</span>
        </div>
      )}
    </div>
  );
}
