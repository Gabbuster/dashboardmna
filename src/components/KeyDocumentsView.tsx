import React, { useState } from 'react';
import { Deal, Role, KeyDocument } from '../types';
import { IconButton, useEscapeKey } from './ui/primitives';
import { 
  FileText, 
  Download, 
  Plus, 
  Search, 
  Edit3, 
  Trash2
} from 'lucide-react';

interface KeyDocumentsViewProps {
  deal: Deal;
  currentRole: Role;
  onUpdateKeyDocuments?: (updatedDocs: KeyDocument[]) => void;
}

const DEFAULT_KEY_DOCS: KeyDocument[] = [
  {
    id: 'doc-cim',
    title: 'Confidential Information Memorandum (CIM)',
    category: 'Info Memo',
    fileFormat: 'PDF',
    fileSize: '4.8 MB',
    updatedDate: '2026-07-15',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/CIM_Titan_vFinal.pdf',
    isFinal: true
  },
  {
    id: 'doc-teaser',
    title: 'Project Titan Executive Teaser',
    category: 'Teaser',
    fileFormat: 'PDF',
    fileSize: '1.2 MB',
    updatedDate: '2026-06-28',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/Project_Titan_Teaser.pdf',
    isFinal: true
  },
  {
    id: 'doc-spa',
    title: 'Share Purchase Agreement (SPA) - Executed Draft',
    category: 'SPA',
    fileFormat: 'DOCX',
    fileSize: '2.4 MB',
    updatedDate: '2026-08-01',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/SPA_Project_Titan_v2.1.docx',
    isFinal: true
  },
  {
    id: 'doc-fvdd',
    title: 'Financial & Tax VDD Final Report (KPMG)',
    category: 'VDD Report',
    fileFormat: 'PDF',
    fileSize: '8.5 MB',
    updatedDate: '2026-07-28',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/KPMG_FVDD_Report_Final.pdf',
    isFinal: true
  },
  {
    id: 'doc-valuation',
    title: 'LBO & 3-Year Valuation Financial Model',
    category: 'Valuation',
    fileFormat: 'XLSX',
    fileSize: '6.1 MB',
    updatedDate: '2026-07-30',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/Titan_Financial_Model_v4.xlsx',
    isFinal: true
  }
];

export const KeyDocumentsView: React.FC<KeyDocumentsViewProps> = ({
  deal,
  currentRole,
  onUpdateKeyDocuments
}) => {
  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';
  const keyDocs = (deal.keyDocuments && deal.keyDocuments.length > 0) ? deal.keyDocuments : DEFAULT_KEY_DOCS;

  const [searchQuery, setSearchQuery] = useState('');

  // Add / Edit Modal state
  const [showDocModal, setShowDocModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState<KeyDocument | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<string>('Info Memo');
  const [docFormat, setDocFormat] = useState('PDF');
  const [docSize, setDocSize] = useState('3.5 MB');
  const [docUrl, setDocUrl] = useState('');
  const [docIsFinal, setDocIsFinal] = useState(true);

  // Escape dismisses the add/edit overlay.
  useEscapeKey(() => {
    setShowDocModal(false);
    setEditingDoc(null);
  });

  const filteredDocs = keyDocs.filter(doc => {
    return doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
           doc.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
           doc.fileFormat.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleOpenAddModal = () => {
    setEditingDoc(null);
    setDocTitle('');
    setDocCategory('Info Memo');
    setDocFormat('PDF');
    setDocSize('3.5 MB');
    setDocUrl('https://dataroom.klarheit-partners.de/titan/');
    setDocIsFinal(true);
    setShowDocModal(true);
  };

  const handleOpenEditModal = (doc: KeyDocument, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingDoc(doc);
    setDocTitle(doc.title);
    setDocCategory(doc.category);
    setDocFormat(doc.fileFormat);
    setDocSize(doc.fileSize);
    setDocUrl(doc.dataroomUrl);
    setDocIsFinal(!!doc.isFinal);
    setShowDocModal(true);
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docUrl.trim()) return;

    let newDocs: KeyDocument[];
    if (editingDoc) {
      newDocs = keyDocs.map(d => d.id === editingDoc.id ? {
        ...d,
        title: docTitle.trim(),
        category: docCategory,
        fileFormat: docFormat.toUpperCase(),
        fileSize: docSize || '2.0 MB',
        updatedDate: new Date().toISOString().split('T')[0],
        dataroomUrl: docUrl.trim(),
        isFinal: docIsFinal
      } : d);
    } else {
      const newDoc: KeyDocument = {
        id: `doc-${Date.now()}`,
        title: docTitle.trim(),
        category: docCategory,
        fileFormat: docFormat.toUpperCase(),
        fileSize: docSize || '2.5 MB',
        updatedDate: new Date().toISOString().split('T')[0],
        dataroomUrl: docUrl.trim(),
        isFinal: docIsFinal
      };
      newDocs = [newDoc, ...keyDocs];
    }

    if (onUpdateKeyDocuments) {
      onUpdateKeyDocuments(newDocs);
    }
    setShowDocModal(false);
    setEditingDoc(null);
  };

  const handleDeleteDoc = (docId: string) => {
    const newDocs = keyDocs.filter(d => d.id !== docId);
    if (onUpdateKeyDocuments) {
      onUpdateKeyDocuments(newDocs);
    }
    setShowDocModal(false);
    setEditingDoc(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Header */}
      <div className="bg-surface rounded-2xl border border-line p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Key Deal Documents
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted font-medium">
            This section collects final and official documents. Links to DR and Secured Cloud
          </p>
        </div>

        {isDealTeam && (
          <button
            onClick={handleOpenAddModal}
            className="min-h-11 sm:min-h-0 bg-brand hover:bg-brand-hover text-on-brand font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors flex items-center justify-center space-x-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add / Manage Documents</span>
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-surface rounded-2xl border border-line p-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="search"
            aria-label="Search documents by title, category or file format"
            placeholder="Search documents by title, category, or file format..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-sm pl-10 pr-4 min-h-11 bg-subtle border border-line rounded-lg focus:bg-surface transition-colors duration-200"
          />
        </div>
      </div>

      {/* Document Grid */}
      {filteredDocs.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-line p-8 text-center text-ink-muted space-y-2">
          <FileText className="w-8 h-8 text-on-inverse mx-auto" />
          <p className="text-sm font-semibold text-ink-soft">No documents match your filter criteria.</p>
          <p className="text-xs text-ink-muted">Try adjusting your search keywords.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredDocs.map(doc => {
            return (
              <li
                key={doc.id}
                className="group bg-surface hover:bg-brand-surface border border-line hover:border-brand-border rounded-xl transition-colors duration-200 flex items-center justify-between gap-2 pr-2"
              >
                {/* The card opens a document in a new tab, so it is an anchor,
                    not a clickable <div>: that makes it keyboard-reachable and
                    gives the usual open-in-new-tab / copy-link affordances. */}
                <a
                  href={doc.dataroomUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-0 flex items-center justify-between gap-4 p-4 rounded-xl"
                >
                  {/* Left: Document Name & Updated Date */}
                  <span className="space-y-1 min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink group-hover:text-brand-ink transition-colors duration-200 leading-snug">
                      {doc.title}
                    </span>
                    <span className="block text-xs text-ink-muted" data-numeric>
                      Updated {new Date(doc.updatedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {' · '}{doc.fileFormat}
                      {/* "opens in a new tab" is announced but not shown. */}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                  </span>

                  {/* Right: Download Icon with File Size */}
                  <span className="flex items-center gap-1.5 shrink-0 text-xs font-semibold text-ink-soft group-hover:text-brand-ink transition-colors duration-200 bg-subtle px-2.5 py-1.5 rounded-lg border border-line">
                    <span data-numeric>{doc.fileSize}</span>
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>

                {isDealTeam && (
                  <IconButton
                    label={`Edit data room link for ${doc.title}`}
                    onClick={(e) => handleOpenEditModal(doc, e)}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </IconButton>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Modal for Add / Edit Key Document */}
      {showDocModal && (
        <div className="fixed inset-0 bg-scrim backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="key-documents-view-dialog-1-title" className="bg-surface rounded-2xl border border-line shadow-xl max-w-lg w-full p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-base font-bold text-ink" id="key-documents-view-dialog-1-title">
                {editingDoc ? 'Edit Key Document Link' : 'Add Key Document Link'}
              </h3>
              <button
                onClick={() => {
                  setShowDocModal(false);
                  setEditingDoc(null);
                }}
                className="min-h-11 sm:min-h-0 text-ink-muted hover:text-ink-soft font-bold text-sm px-2 py-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDoc} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="key-documents-view-document-title-1">
                  Document Title <span className="text-crit-ink">*</span>
                </label>
                <input id="key-documents-view-document-title-1"
                  type="text"
                  required
                  placeholder="e.g. Share Purchase Agreement (SPA) - Final Signed"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full text-xs bg-subtle border border-line-strong rounded-lg p-2.5 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="key-documents-view-category-2">
                    Category
                  </label>
                  <select id="key-documents-view-category-2"
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="w-full text-xs bg-subtle border border-line-strong rounded-lg p-2.5 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
                  >
                    <option value="Info Memo">Info Memo</option>
                    <option value="Teaser">Teaser</option>
                    <option value="SPA">SPA</option>
                    <option value="VDD Report">VDD Report</option>
                    <option value="Valuation">Valuation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="key-documents-view-file-format-size-3">
                    File Format & Size
                  </label>
                  <div className="flex gap-2">
                    <input id="key-documents-view-file-format-size-3"
                      type="text"
                      placeholder="PDF / DOCX"
                      value={docFormat}
                      onChange={(e) => setDocFormat(e.target.value)}
                      className="w-1/2 text-xs bg-subtle border border-line-strong rounded-lg p-2.5 focus:bg-surface uppercase"
                    />
                    <input
                      type="text"
                      aria-label="File size"
                      placeholder="2.5 MB"
                      value={docSize}
                      onChange={(e) => setDocSize(e.target.value)}
                      className="w-1/2 text-xs bg-subtle border border-line-strong rounded-lg p-2.5 focus:bg-surface"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="key-documents-view-data-room-direct-download-url-4">
                  Data Room Direct Download URL <span className="text-crit-ink">*</span>
                </label>
                <input id="key-documents-view-data-room-direct-download-url-4"
                  type="url"
                  required
                  placeholder="https://dataroom.firm.com/docs/file.pdf"
                  value={docUrl}
                  onChange={(e) => setDocUrl(e.target.value)}
                  className="w-full text-xs bg-subtle border border-line-strong rounded-lg p-2.5 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="docIsFinal"
                  checked={docIsFinal}
                  onChange={(e) => setDocIsFinal(e.target.checked)}
                  className="rounded border-line-strong text-brand-ink focus:ring-brand h-4 w-4 cursor-pointer"
                />
                <label htmlFor="docIsFinal" className="text-xs font-bold text-ink cursor-pointer">
                  Mark as Final Version (Displays green 'FINAL' tag for Executives)
                </label>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-line">
                {editingDoc ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteDoc(editingDoc.id)}
                    className="min-h-11 sm:min-h-0 text-xs font-bold text-crit-ink bg-crit-surface hover:bg-crit-border border border-crit px-3 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDocModal(false);
                      setEditingDoc(null);
                    }}
                    className="min-h-11 sm:min-h-0 text-xs font-semibold text-ink-soft hover:text-ink bg-strong hover:bg-line px-3 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-11 sm:min-h-0 text-xs font-bold text-on-brand bg-brand hover:bg-brand-hover px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    {editingDoc ? 'Save Changes' : 'Add Document'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
