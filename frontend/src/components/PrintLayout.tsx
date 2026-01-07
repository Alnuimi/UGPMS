import { ReactNode } from 'react'
import { useTranslation } from '../i18n/useTranslation'

interface PrintLayoutProps {
  title: string
  subtitle?: string
  metaLeft?: ReactNode
  metaRight?: ReactNode
  children: ReactNode
}

/**
 * State-of-the-art Generic Print Layout for Sila System.
 * Ensures browser view is untouched while providing a premium print experience.
 */
export default function PrintLayout({
  title,
  subtitle,
  metaLeft,
  metaRight,
  children,
}: PrintLayoutProps) {
  const { t } = useTranslation()

  return (
    <div className="print-system-wrapper">
      {/* 
          PRINT HEADER: Hidden in browser, visible only in print.
      */}
      <header className="hidden print:block print-header-frame">
        <div className="print-header-top">
          <div className="print-title-group">
            <h1 className="report-title">{title}</h1>
            {subtitle && <p className="report-subtitle">{subtitle}</p>}
          </div>
          <div className="print-brand">
            <span className="brand-sila text-primary-dark">SILA</span>
            <span className="brand-system">SYSTEM</span>
          </div>
        </div>

        <div className="print-header-meta">
          <div className="meta-item">{metaLeft}</div>
          <div className="meta-item text-left">
            {metaRight || `${t('common.printDate') || 'تاريخ الطباعة'}: ${new Date().toLocaleDateString('ar-SA')}`}
          </div>
        </div>
      </header>

      {/* 
          MAIN CONTENT: Visible in both browser and print.
      */}
      <div className="print-content-main">
        {children}
      </div>

      {/* 
          PRINT FOOTER: Hidden in browser, visible only in print.
      */}
      <footer className="hidden print:block print-footer-frame text-xs text-gray-400 mt-8 border-t pt-4 flex justify-between">
        <span>{t('common.reportGeneratedBySila') || 'تم استخراج هذا التقرير آلياً عبر نظام صلة'}</span>
        <span className="page-number-placeholder"></span>
      </footer>

      <style>{`
        @media print {
          /* Reset and Multi-page Support */
          html, body {
            height: auto !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            color: #111 !important;
            direction: rtl !important;
          }

          /* Target specific structural containers to allow flow */
          #root, .app-wrapper, .main-layout, main, .print-system-wrapper, .print-frame {
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
            display: block !important;
            position: relative !important; /* Changed from static to relative for stability */
            flex: none !important;
          }

          /* CRITICAL: Explicitly hide non-visual tags that Vite/React might inject */
          script, style, noscript, title, meta {
            display: none !important;
            visibility: hidden !important;
          }

          /* Page configuration */
          @page {
            size: A4 portrait;
            margin: 15mm 10mm;
          }

          /* Hide UI Elements */
          .no-print,
          nav,
          aside,
          header:not(.print-header-frame),
          footer:not(.print-footer-frame),
          button,
          .pagination,
          [class*="actions"],
          [class*="Actions"],
          .btn,
          input,
          select,
          .search-bar,
          .modal-overlay,
          [role="navigation"] {
            display: none !important;
            visibility: hidden !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* Show Print-Only Frames */
          .hidden.print\\:block {
            display: block !important;
            visibility: visible !important;
          }

          /* Print Header */
          .print-header-frame {
            border-bottom: 2pt solid #1e3a8a !important;
            margin-bottom: 30px !important;
            padding-bottom: 15px !important;
          }

          .print-header-top {
            display: flex !important;
            justify-content: space-between !important;
            align-items: flex-start !important;
            margin-bottom: 20px !important;
            flex-direction: row !important;
          }

          .report-title {
            font-size: 24pt !important;
            font-weight: 800 !important;
            color: #111 !important;
          }

          /* Table Adaptivity */
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            table-layout: auto !important;
            margin-top: 10px !important;
            page-break-after: auto !important;
          }

          thead {
            display: table-header-group !important;
          }

          tr {
            page-break-inside: avoid !important;
            page-break-after: auto !important;
          }

          th, td {
            border: 1pt solid #d1d5db !important;
            padding: 10px 8px !important;
            text-align: right !important;
            font-size: 10pt !important;
            white-space: normal !important;
          }

          th {
            background-color: #f3f4f6 !important;
            font-weight: 700 !important;
          }

          tbody tr:nth-child(even) {
            background-color: #fafafa !important;
          }

          /* Flatten SILA components */
          .card, .table-container, .overflow-hidden, [class*="shadow"] {
            box-shadow: none !important;
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            max-height: none !important;
          }
        }
      `}</style>
    </div>
  )
}
