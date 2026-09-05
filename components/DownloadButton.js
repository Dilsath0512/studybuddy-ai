/**
 * DownloadButton.js — Precision Typeset PDF Exporter.
 * - Single combined SVG brand lockup (eliminates any baseline/icon misalignment).
 * - Clean academic section headings (no decorative vertical bars).
 * - Clean Source Document card (no unnecessary badges).
 * - Preserved 1., 2., 3. numbering with fixed-width column and hanging indent.
 * - Full header on Page 1 only; expanded printable space on Page 2+.
 * - Protected reserved footer safe zone on every page.
 */

'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function DownloadButton({ filename, summary, keyPoints }) {
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPDF = async () => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      const now = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      const cleanDocTitle = filename || 'Uploaded Document';

      // Single combined StudyBuddy Brand Lockup SVG (Icon + Wordmark precomposed as one graphic)
      const brandLockupSvg = `
        <svg width="160" height="34" viewBox="0 0 160 34" fill="none" xmlns="http://www.w3.org/2000/svg" style="display: block;">
          <defs>
            <linearGradient id="sbPdfGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FF6B2C"/>
              <stop offset="100%" stop-color="#FF3D00"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="34" height="34" rx="8" fill="url(#sbPdfGrad)"/>
          <path d="M27 15v5M7 15l10-4.5 10 4.5-10 4.5z" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M11 16.8v4.2c2.5 2.5 9.5 2.5 12 0v-4.2" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="44" y="24.5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" font-size="20" font-weight="800" letter-spacing="-0.5px">
            <tspan fill="#0F172A">Study</tspan><tspan fill="#FF6B2C">Buddy</tspan>
          </text>
        </svg>
      `;

      // Page 1 Header
      const createPageOneHeaderHtml = () => `
        <div style="border-bottom: 2px solid #FF6B2C; padding-bottom: 14px; margin-bottom: 20px; box-sizing: border-box; width: 100%;">
          <table style="width: 100%; border-collapse: collapse; border: none; padding: 0; margin: 0;">
            <tr>
              <td style="vertical-align: middle; padding: 0; text-align: left;">
                ${brandLockupSvg}
              </td>
              <td style="vertical-align: middle; text-align: right; padding: 0;">
                <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.6px; line-height: 1.2; margin-bottom: 3px;">
                  Study Notes & Summary Report
                </div>
                <div style="font-size: 11.5px; font-weight: 700; color: #1e293b; line-height: 1.2;">
                  ${now}
                </div>
              </td>
            </tr>
          </table>
        </div>
      `;

      // Subtle Watermark on every page
      const watermarkHtml = `
        <div style="position: absolute; top: 48%; left: 50%; transform: translate(-50%, -50%) rotate(-28deg); font-size: 78px; font-weight: 900; color: rgba(255, 107, 44, 0.042); letter-spacing: 6px; pointer-events: none; z-index: 0; user-select: none; white-space: nowrap; text-align: center;">
          StudyBuddy AI
        </div>
      `;

      // Reserved Footer on every page
      const createFooterHtml = (pageNum, totalPages) => `
        <div style="position: absolute; bottom: 22px; left: 48px; right: 48px; height: 32px; border-top: 1px solid #e2e8f0; padding-top: 10px; box-sizing: border-box; z-index: 2; background-color: #ffffff;">
          <table style="width: 100%; border-collapse: collapse; border: none; padding: 0; margin: 0;">
            <tr>
              <td style="vertical-align: middle; text-align: left; padding: 0; font-size: 10.5px; color: #64748b; line-height: 1;">
                <strong style="color: #FF6B2C; font-weight: 700;">StudyBuddy AI</strong>
                <span>• AI-powered study companion • studybuddy.ai</span>
              </td>
              <td style="vertical-align: middle; text-align: right; padding: 0; font-size: 10.5px; font-weight: 600; color: #94a3b8; line-height: 1;">
                Page ${pageNum} of ${totalPages}
              </td>
            </tr>
          </table>
        </div>
      `;

      // Master hidden rendering sandbox
      const sandbox = document.createElement('div');
      sandbox.style.position = 'fixed';
      sandbox.style.top = '-99999px';
      sandbox.style.left = '-99999px';
      sandbox.style.width = '794px'; // Exact A4 @ 96DPI
      document.body.appendChild(sandbox);

      // Collect structured blocks
      const itemsToRender = [];

      // 1. Clean Source Document Info Card (for Page 1 - No Verified Notes badge)
      itemsToRender.push({
        id: 'docInfo',
        type: 'docInfo',
        html: `
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 9px; padding: 14px 18px; margin-bottom: 18px; box-sizing: border-box; width: 100%;">
            <span style="font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; display: block; line-height: 1.2; margin-bottom: 4px;">
              Source Document
            </span>
            <div style="font-size: 13.5px; font-weight: 700; color: #0f172a; word-break: break-all; line-height: 1.4;">
              📄 ${cleanDocTitle}
            </div>
          </div>
        `,
      });

      // 2. Executive Summary Section (Clean bold heading without decorative bars)
      const summaryParagraphs = (summary || 'No summary available.')
        .split('\n\n')
        .filter((p) => p.trim());

      itemsToRender.push({
        id: 'summaryHeader',
        type: 'summaryHeader',
        html: `
          <div style="margin-bottom: 12px; box-sizing: border-box; width: 100%;">
            <h2 style="margin: 0; font-size: 15px; font-weight: 700; color: #0f172a; line-height: 1.3; letter-spacing: -0.01em;">
              Executive Summary
            </h2>
          </div>
        `,
      });

      summaryParagraphs.forEach((para, pIdx) => {
        itemsToRender.push({
          id: `summaryPara_${pIdx}`,
          type: 'summaryPara',
          html: `
            <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; padding: 14px 16px; margin-bottom: 16px; box-sizing: border-box; width: 100%;">
              <p style="font-size: 13px; line-height: 1.75; color: #334155; margin: 0; word-break: break-word;">
                ${para.replace(/\n/g, '<br/>')}
              </p>
            </div>
          `,
        });
      });

      // 3. Key Points Section (Clean bold heading without decorative bars)
      itemsToRender.push({
        id: 'keyPointsHeader',
        type: 'keyPointsHeader',
        html: `
          <div style="margin-top: 8px; margin-bottom: 12px; box-sizing: border-box; width: 100%;">
            <h2 style="margin: 0; font-size: 15px; font-weight: 700; color: #0f172a; line-height: 1.3; letter-spacing: -0.01em;">
              Key Concepts & Takeaways
            </h2>
          </div>
        `,
      });

      const rawPoints = Array.isArray(keyPoints) && keyPoints.length > 0 ? keyPoints : ['No key points available.'];
      rawPoints.forEach((pt, idx) => {
        itemsToRender.push({
          id: `keyPoint_${idx + 1}`,
          type: 'keyPointItem',
          pointNumber: idx + 1,
          html: `
            <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; margin-bottom: 11px; box-sizing: border-box; width: 100%;">
              <table style="width: 100%; border-collapse: collapse; border: none;">
                <tr>
                  <td style="vertical-align: top; width: 28px; padding: 12px 0 12px 16px; font-size: 13.5px; font-weight: 700; color: #FF6B2C; line-height: 1.7; white-space: nowrap;">
                    ${idx + 1}.
                  </td>
                  <td style="vertical-align: top; padding: 12px 16px 12px 6px; font-size: 13px; line-height: 1.7; color: #334155; word-break: break-word;">
                    ${pt}
                  </td>
                </tr>
              </table>
            </div>
          `,
        });
      });

      // Measurer element to determine exact rendered height with margins included
      const measurer = document.createElement('div');
      measurer.style.width = '698px'; // 794px - 2*48px padding
      measurer.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
      measurer.style.boxSizing = 'border-box';
      measurer.style.visibility = 'hidden';
      sandbox.appendChild(measurer);

      const measureItemHeight = (itemHtml) => {
        measurer.innerHTML = `<div style="overflow: hidden; width: 698px; box-sizing: border-box;">${itemHtml}</div>`;
        return measurer.offsetHeight;
      };

      // Space allocation per page:
      // Page 1: Header (114px) + Footer reserve (80px) + Safety (25px) -> Available content: 820px
      // Page 2+: Top padding only (36px) + Footer reserve (80px) + Safety (25px) -> Available content: 960px!
      const PAGE_1_MAX_HEIGHT = 820;
      const PAGE_SUBSEQUENT_MAX_HEIGHT = 960;

      const pages = [];
      let currentPageItems = [];
      let currentHeight = 0;

      for (let i = 0; i < itemsToRender.length; i++) {
        const item = itemsToRender[i];
        const itemHeight = measureItemHeight(item.html);
        const maxLimitForCurrentPage = pages.length === 0 ? PAGE_1_MAX_HEIGHT : PAGE_SUBSEQUENT_MAX_HEIGHT;

        // Prevent orphaned headers
        if (item.type === 'keyPointsHeader' || item.type === 'summaryHeader') {
          const nextItem = itemsToRender[i + 1];
          const nextItemHeight = nextItem ? measureItemHeight(nextItem.html) : 0;
          if (currentPageItems.length > 0 && currentHeight + itemHeight + nextItemHeight > maxLimitForCurrentPage) {
            pages.push([...currentPageItems]);
            currentPageItems = [item];
            currentHeight = itemHeight;
            continue;
          }
        }

        // Standard page boundary check
        if (currentPageItems.length > 0 && currentHeight + itemHeight > maxLimitForCurrentPage) {
          pages.push([...currentPageItems]);
          currentPageItems = [item];
          currentHeight = itemHeight;
        } else {
          currentPageItems.push(item);
          currentHeight += itemHeight;
        }
      }

      if (currentPageItems.length > 0) {
        pages.push(currentPageItems);
      }

      sandbox.removeChild(measurer);

      const totalPages = pages.length;

      // Render PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
        const isFirstPage = pageIdx === 0;
        const pageContainer = document.createElement('div');
        pageContainer.style.width = '794px';
        pageContainer.style.height = '1123px';
        pageContainer.style.backgroundColor = '#ffffff';
        pageContainer.style.color = '#0f172a';
        pageContainer.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
        pageContainer.style.padding = isFirstPage ? '32px 48px 65px' : '36px 48px 65px';
        pageContainer.style.boxSizing = 'border-box';
        pageContainer.style.position = 'relative';
        pageContainer.style.overflow = 'hidden';

        const pageContentHtml = pages[pageIdx].map((item) => item.html).join('');
        const maxContentBoxHeight = isFirstPage ? '840px' : '980px';

        pageContainer.innerHTML = `
          ${watermarkHtml}
          <div style="position: relative; z-index: 1; height: 100%; display: flex; flex-direction: column;">
            ${isFirstPage ? createPageOneHeaderHtml() : ''}
            <div style="flex-grow: 1; max-height: ${maxContentBoxHeight}; overflow: hidden; width: 100%; box-sizing: border-box;">
              ${pageContentHtml}
            </div>
            ${createFooterHtml(pageIdx + 1, totalPages)}
          </div>
        `;

        sandbox.appendChild(pageContainer);

        const canvas = await html2canvas(pageContainer, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
        });

        sandbox.removeChild(pageContainer);

        const imgData = canvas.toDataURL('image/jpeg', 0.95);

        if (pageIdx > 0) {
          pdf.addPage();
        }
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      }

      document.body.removeChild(sandbox);

      const cleanFileName = (filename || 'study-notes')
        .replace(/\.[^/.]+$/, '')
        .replace(/[<>:"/\\|?*]+/g, '_');

      pdf.save(`${cleanFileName}_StudyBuddy.pdf`);
    } catch (err) {
      console.error('PDF generation error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleDownloadPDF}
      disabled={isExporting}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '7px',
        padding: '8px 16px',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        color: isExporting ? 'var(--text-subtle)' : 'var(--text-muted)',
        fontSize: '13px',
        fontWeight: 500,
        cursor: isExporting ? 'not-allowed' : 'pointer',
        transition: 'border-color 0.15s, color 0.15s',
      }}
      onMouseEnter={(e) => {
        if (!isExporting) {
          e.currentTarget.style.borderColor = 'var(--border-hover)';
          e.currentTarget.style.color = 'var(--text)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isExporting) {
          e.currentTarget.style.borderColor = 'var(--border)';
          e.currentTarget.style.color = 'var(--text-muted)';
        }
      }}
    >
      {isExporting ? (
        <>
          <Loader2 size={14} className="spin" />
          Exporting PDF...
        </>
      ) : (
        <>
          <Download size={14} strokeWidth={1.75} />
          Export notes (PDF)
        </>
      )}
    </button>
  );
}
