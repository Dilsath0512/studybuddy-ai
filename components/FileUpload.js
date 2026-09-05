/**
 * FileUpload.js
 * Drag-and-drop + click-to-browse upload zone.
 * Uses lucide-react icons — no emojis.
 */

'use client';

import { useState, useRef, useCallback } from 'react';
import { UploadCloud, CheckCircle } from 'lucide-react';

const ALLOWED_TYPES = ['.pdf', '.docx', '.txt'];
const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

export default function FileUpload({ onUploadStart, onUploadComplete, onError, isLoading }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const inputRef = useRef(null);

  const validateFile = (file) => {
    if (!file) {
      return 'Please select a study file to upload.';
    }
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_TYPES.includes(ext)) {
      return 'Unsupported file format. Please upload a PDF, DOCX, or TXT study document.';
    }
    if (file.size === 0) {
      return 'The selected file appears to be empty. Please choose a file with content.';
    }
    if (file.size > MAX_SIZE_BYTES) {
      return `This file is larger than the ${MAX_SIZE_MB} MB upload limit.`;
    }
    return null;
  };

  const uploadFile = useCallback(async (file) => {
    if (isLoading) return;
    const err = validateFile(file);
    if (err) { onError(err); return; }

    setSelectedFile(file);
    onUploadStart(file.name);

    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.success) {
          onUploadComplete(data);
        } else {
          onError(data.error || 'Upload failed. Please check your document and try again.');
        }
      } catch {
        onError('Unable to process the document. Please try again.');
      }
    };
    xhr.onerror = () => onError('Network error. Check your connection and try again.');
    xhr.open('POST', '/api/process');
    xhr.send(formData);
  }, [onUploadStart, onUploadComplete, onError, isLoading]);

  const handleDragOver  = (e) => { e.preventDefault(); if (!isLoading) setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop      = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isLoading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };
  const handleChange = (e) => {
    if (isLoading) return;
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
    e.target.value = '';
  };

  /* ── Styles ── */
  const zoneStyle = {
    border: `1.5px dashed ${isDragging ? 'var(--accent)' : 'var(--border-hover)'}`,
    borderRadius: '12px',
    padding: '44px 28px',
    textAlign: 'center',
    cursor: isLoading ? 'default' : 'pointer',
    backgroundColor: isDragging ? 'var(--accent-dim)' : 'var(--surface-2)',
    transition: 'border-color 0.15s, background-color 0.15s',
    opacity: isLoading ? 0.6 : 1,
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
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}
        >
          <UploadCloud
            size={24}
            strokeWidth={1.75}
            color={isDragging ? 'var(--accent)' : 'var(--text-muted)'}
            style={{ transition: 'color 0.15s' }}
          />
        </div>

        {/* Copy */}
        <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', marginBottom: '4px' }}>
          Upload study material
        </p>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Drop a PDF, DOCX or TXT file here or{' '}
          <span style={{ color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
            choose a file
          </span>
        </p>

        {/* Format hint */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '6px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
          <span style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-subtle)' }}>
            PDF, DOCX, TXT • Maximum {MAX_SIZE_MB} MB
          </span>
        </div>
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
