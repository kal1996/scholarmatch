import { useState, useEffect } from "react";
import api from "../../../api";
import CvUploadCard from "../CvUploadCard";

const DOCUMENT_CATEGORIES = [
  { type: "ACADEMIC_TRANSCRIPT", name: "Academic Transcript", desc: "Official university semester grade reports or transcript of records." },
  { type: "ENROLLMENT_CERTIFICATE", name: "Enrollment Certificate", desc: "Proof of active student status from your university registrar." },
  { type: "PERSONAL_STATEMENT", name: "Personal Statement", desc: "Letter of motivation describing academic objectives and vision." },
  { type: "ACADEMIC_CERTIFICATE", name: "Academic Certificate", desc: "Degree, diploma, or standardized exam completion certificates." },
  { type: "IDENTITY_DOCUMENT", name: "Identity Document / Fayda ID", desc: "National Fayda ID card or valid student identification." },
  { type: "AWARDS_ACHIEVEMENTS", name: "Awards and Achievements", desc: "Honors, competition accolades, or hackathon certificates." },
  { type: "FINANCIAL_NEED", name: "Financial Need Documentation", desc: "Household income statement or kebele/community aid letter." },
  { type: "OTHER", name: "Supporting Materials", desc: "Additional portfolios, writing samples, or publications." },
];

const STATUS_STYLES = {
  VERIFIED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  PENDING_VERIFICATION: "bg-amber-100 text-amber-800 border-amber-200",
  UPLOADED: "bg-sky-100 text-sky-800 border-sky-200",
  REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
  RESUBMISSION_REQUIRED: "bg-orange-100 text-orange-800 border-orange-200",
};

export default function DocumentsView({ addToast }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Upload Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] = useState("ACADEMIC_TRANSCRIPT");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileUrlInput, setFileUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const res = await api.get("/documents");
      setDocuments(res.data?.documents || []);
    } catch (err) {
      console.error("Failed to fetch documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  async function handleUpload(e) {
    e.preventDefault();
    if (!docTitle.trim()) {
      setError("Document title is required.");
      return;
    }
    if (!selectedFile && !fileUrlInput.trim()) {
      setError("Choose a file or enter a document URL.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("title", docTitle.trim());
        formData.append("documentType", docType);
        await api.post("/documents", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.post("/documents", {
          title: docTitle.trim(),
          documentType: docType,
          fileName: `${docTitle.replace(/\s+/g, "_")}.pdf`,
          fileSize: "1.2 MB",
          mimeType: "application/pdf",
          fileUrl: fileUrlInput.trim(),
        });
      }

      if (addToast) addToast("Document uploaded and submitted for administrator verification!");
      setModalOpen(false);
      setDocTitle("");
      setSelectedFile(null);
      setFileUrlInput("");
      await loadDocuments();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload document.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(docId) {
    if (!window.confirm("Are you sure you want to delete this document from your portfolio?")) return;
    try {
      await api.delete(`/documents/${docId}`);
      if (addToast) addToast("Document removed from portfolio.");
      await loadDocuments();
    } catch (err) {
      alert("Failed to delete document.");
    }
  }

  const verifiedCount = documents.filter((d) => d.status === "VERIFIED").length;
  const pendingCount = documents.filter((d) => ["PENDING_VERIFICATION", "UPLOADED"].includes(d.status)).length;
  const actionNeededCount = documents.filter((d) => ["REJECTED", "RESUBMISSION_REQUIRED"].includes(d.status)).length;

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f2744] p-8 text-white shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <span className="rounded-full bg-teal-400/20 border border-teal-300/30 px-3 py-1 text-xs font-semibold text-teal-200">
              Verified Digital Portfolio
            </span>
            <h2 className="text-2xl font-bold mt-2">Document Management</h2>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">
              Upload, verify, and organize your official transcripts, CVs, enrollment certificates, and awards. Formats supported: PDF, DOCX, JPG, and PNG (up to 10 MB).
            </p>
          </div>

          <button
            onClick={() => {
              setError("");
              setModalOpen(true);
            }}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600 text-white font-bold text-xs transition shadow-md shadow-sky-200/60 cursor-pointer shrink-0"
          >
            + Upload New Document
          </button>
        </div>
      </div>

      <CvUploadCard />

      {/* Summary Metrics */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center">
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">Verified Credentials</span>
          <span className="text-2xl font-extrabold text-emerald-700">{verifiedCount}</span>
          <span className="text-[10px] text-emerald-600 block mt-0.5">Approved by Reviewer</span>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-center">
          <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">Pending Verification</span>
          <span className="text-2xl font-extrabold text-amber-700">{pendingCount}</span>
          <span className="text-[10px] text-amber-600 block mt-0.5">In Review Queue</span>
        </div>

        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-center">
          <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider block">Action Required</span>
          <span className="text-2xl font-extrabold text-rose-700">{actionNeededCount}</span>
          <span className="text-[10px] text-rose-600 block mt-0.5">Resubmission Needed</span>
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Your Academic Documents</h3>
            <p className="text-xs text-slate-500">Official records attached to your scholarship applications</p>
          </div>
          <span className="text-xs font-bold text-slate-500">
            {documents.length} Documents Stored
          </span>
        </div>

        {loading ? (
          <p className="text-xs text-slate-400 py-8 text-center">Loading your document repository...</p>
        ) : documents.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <span className="text-4xl">📄</span>
            <h4 className="font-extrabold text-slate-800 text-sm">No Documents Uploaded</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Upload your official academic transcripts and certificates so reviewers can verify your credentials.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {documents.map((doc) => {
              const statusBadge = STATUS_STYLES[doc.status] || "bg-slate-100 text-slate-700";
              const readableType = DOCUMENT_CATEGORIES.find((c) => c.type === doc.documentType)?.name || doc.documentType;

              return (
                <div key={doc.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-lg shrink-0">
                      📄
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-extrabold text-slate-900">{doc.title}</h4>
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border uppercase tracking-wider ${statusBadge}`}>
                          {doc.status.replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Type: <strong className="text-slate-700">{readableType}</strong> · File: {doc.fileName} ({doc.fileSize || "1.2 MB"})
                      </p>

                      {doc.verificationNotes && (
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 mt-1">
                          <strong>Reviewer Notes:</strong> {doc.verificationNotes}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {doc.fileUrl && (
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
                      >
                        Preview / Download
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(doc.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Credential Upload</span>
                <h3 className="text-lg font-extrabold text-slate-900">Add Document to Portfolio</h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="h-8 w-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Official University Transcript (Semesters 1-6)"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Document Category *</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  {DOCUMENT_CATEGORIES.map((c) => (
                    <option key={c.type} value={c.type}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* File input */}
              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-5 text-center space-y-2 bg-slate-50/50">
                <span className="text-2xl">📁</span>
                <p className="text-xs font-bold text-slate-700">Choose File (PDF, DOCX, JPG, PNG)</p>
                <p className="text-[10px] text-slate-400">Max file size: 10 MB</p>
                <input
                  type="file"
                  accept=".pdf,.docx,.jpg,.jpeg,.png"
                  onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                  className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-gradient-to-r file:from-sky-400 file:via-cyan-500 file:to-blue-500 file:text-white hover:file:from-sky-500 hover:file:via-cyan-600 hover:file:to-blue-600 cursor-pointer"
                />
                {selectedFile && (
                  <p className="text-xs font-bold text-emerald-600 mt-1">
                    Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Or Document Web URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={fileUrlInput}
                  onChange={(e) => setFileUrlInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600 text-white font-bold text-xs transition shadow-md shadow-sky-200/60 disabled:opacity-50 cursor-pointer"
                >
                  {uploading ? "Submitting..." : "Upload Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
