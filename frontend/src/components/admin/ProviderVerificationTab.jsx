import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  LoaderCircle,
  MapPin,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import api from "../../api";
import { getErrorMessage } from "./adminConstants";

function websiteHref(value) {
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function ProviderReviewModal({ provider, onClose, onDecision }) {
  const [document, setDocument] = useState(null);
  const [documentLoading, setDocumentLoading] = useState(true);
  const [documentError, setDocumentError] = useState("");
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [decisionError, setDecisionError] = useState("");
  const website = websiteHref(provider.website);

  useEffect(() => {
    let active = true;
    let objectUrl;

    async function loadDocument() {
      try {
        const response = await api.get(
          `/admin/providers/${provider.id}/verification-document`,
          { responseType: "blob" }
        );
        objectUrl = URL.createObjectURL(response.data);
        if (active) {
          setDocument({
            url: objectUrl,
            type: response.headers["content-type"] || response.data.type,
          });
        }
      } catch (error) {
        if (active) {
          setDocumentError(getErrorMessage(error, "Unable to load the submitted license document."));
        }
      } finally {
        if (active) setDocumentLoading(false);
      }
    }

    loadDocument();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [provider.id]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape" && !saving) onClose();
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose, saving]);

  async function submitDecision(action) {
    setSaving(true);
    setDecisionError("");
    try {
      await onDecision(
        provider,
        action,
        action === "REJECT" ? rejectionReason.trim() : undefined
      );
    } catch (error) {
      setDecisionError(error.message || "Could not update provider verification.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="provider-review-heading"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-700">
                Provider verification
              </p>
              <h2 id="provider-review-heading" className="mt-1 truncate text-lg font-bold text-slate-900 sm:text-xl">
                {provider.organizationName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close review"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)] sm:p-7">
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-900">Organization details</h3>
              <dl className="mt-4 space-y-4">
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Official email</dt>
                  <dd className="mt-1 break-all text-sm font-medium text-slate-900">
                    {provider.officialEmail || provider.contactEmail || provider.user?.email || "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Website</dt>
                  <dd className="mt-1 break-all text-sm font-medium">
                    {website ? (
                      <a href={website} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
                        {provider.website}
                      </a>
                    ) : (
                      <span className="text-slate-800">{provider.website || "Not provided"}</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Country</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">{provider.country || "Not provided"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">License number</dt>
                  <dd className="mt-1 break-all text-sm font-medium text-slate-900">
                    {provider.licenseNumber || "Not provided"}
                  </dd>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Trusted domain</dt>
                    <dd className="mt-1">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        provider.isTrustedDomain
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {provider.isTrustedDomain ? "Trusted TLD" : "Standard domain"}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Document text check</dt>
                    <dd className="mt-1">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        provider.docMatchesOrgName
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {provider.docMatchesOrgName ? "Organization/license matched" : "Manual review"}
                      </span>
                    </dd>
                  </div>
                </div>
                {provider.organizationType && (
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Organization type</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-900">{provider.organizationType}</dd>
                  </div>
                )}
              </dl>
            </div>

            {provider.description && (
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-bold text-slate-900">About the organization</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{provider.description}</p>
              </div>
            )}

            {rejectMode && (
              <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
                <label htmlFor="provider-rejection-reason" className="text-sm font-semibold text-red-900">
                  Reason for rejection
                </label>
                <textarea
                  id="provider-rejection-reason"
                  rows={4}
                  maxLength={1000}
                  required
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Explain what needs to be corrected."
                  className="mt-2 w-full resize-y rounded-lg border border-red-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                />
                <p className="mt-1 text-right text-xs text-slate-500">{rejectionReason.length}/1000</p>
              </div>
            )}
            {decisionError && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {decisionError}
              </p>
            )}
          </div>

          <section className="flex min-h-[300px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
                <h3 className="truncate text-sm font-bold text-slate-900">
                  {provider.verificationDocFileName || "Submitted license document"}
                </h3>
              </div>
              {document?.url && (
                <a
                  href={document.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Open separately
                </a>
              )}
            </div>
            {documentLoading ? (
              <div className="flex flex-1 items-center justify-center gap-2 text-sm text-slate-500">
                <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
                Loading secure document…
              </div>
            ) : documentError ? (
              <div role="alert" className="m-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{documentError}</span>
              </div>
            ) : document?.type?.includes("pdf") ? (
              <iframe
                title={`${provider.organizationName} license document`}
                src={document.url}
                className="min-h-[400px] w-full flex-1 bg-white"
              />
            ) : document?.type?.startsWith("image/") ? (
              <div className="flex flex-1 items-center justify-center overflow-auto p-3">
                <img
                  src={document.url}
                  alt={`${provider.organizationName} license document`}
                  className="max-h-[560px] max-w-full object-contain"
                />
              </div>
            ) : document ? (
              <div className="flex flex-1 items-center justify-center p-6 text-center">
                <a href={document.url} download className="font-semibold text-indigo-700 underline">
                  Download submitted document
                </a>
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-slate-500">
                No license document was submitted.
              </div>
            )}
          </section>
        </div>

        <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Close
          </button>
          {rejectMode ? (
            <>
              <button
                type="button"
                onClick={() => setRejectMode(false)}
                disabled={saving}
                className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => submitDecision("REJECT")}
                disabled={saving || rejectionReason.trim().length < 3}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
              >
                {saving && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Confirm rejection
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setRejectMode(true)}
                disabled={saving}
                className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => submitDecision("APPROVE")}
                disabled={saving || !provider.verificationDocUrl || !provider.licenseNumber}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
              >
                {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                Approve
              </button>
            </>
          )}
        </footer>
      </section>
    </div>
  );
}

export default function ProviderVerificationTab({ onVerificationChange }) {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [notice, setNotice] = useState("");

  const fetchPendingProviders = useCallback(() => api.get("/admin/providers/pending"), []);

  const loadPendingProviders = useCallback(async () => {
    try {
      const response = await fetchPendingProviders();
      setProviders(response.data.providers || []);
      setError("");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not load pending providers."));
    } finally {
      setLoading(false);
    }
  }, [fetchPendingProviders]);

  useEffect(() => {
    let active = true;
    fetchPendingProviders()
      .then((response) => {
        if (active) {
          setProviders(response.data.providers || []);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, "Could not load pending providers."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchPendingProviders]);

  function refreshProviders() {
    setLoading(true);
    setError("");
    loadPendingProviders();
  }

  async function decideProvider(provider, action, rejectionReason) {
    try {
      const response = await api.patch(`/admin/providers/${provider.id}/verify`, {
        action,
        ...(action === "REJECT" ? { rejectionReason } : {}),
      });
      setProviders((current) => current.filter((item) => item.id !== provider.id));
      setSelectedProvider(null);
      setNotice(
        `${provider.organizationName} ${action === "APPROVE" ? "was approved" : "was rejected"}.`
      );
      if (onVerificationChange) {
        try {
          await onVerificationChange(response.data.provider);
        } catch {
          setNotice("Provider decision saved, but the admin summary could not be refreshed.");
        }
      }
    } catch (requestError) {
      throw new Error(getErrorMessage(requestError, "Could not update provider verification."));
    }
  }

  const pendingCount = providers.length;

  return (
    <section className="space-y-5">
      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss message">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-700" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">Provider verification</h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {pendingCount} pending
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Review organization details and license documents before approving providers.
            </p>
          </div>
          <button
            type="button"
            onClick={refreshProviders}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </button>
        </div>

        {error && (
          <div className="m-5 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </span>
            <button type="button" onClick={refreshProviders} className="shrink-0 font-semibold underline">
              Retry
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3.5">Organization Name</th>
                <th scope="col" className="px-4 py-3.5">Website</th>
                <th scope="col" className="px-4 py-3.5">Country</th>
                <th scope="col" className="px-4 py-3.5">License Document</th>
                <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Loading pending providers…
                    </span>
                  </td>
                </tr>
              ) : providers.map((provider) => {
                const website = websiteHref(provider.website);
                return (
                  <tr key={provider.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{provider.organizationName || "Unnamed organization"}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {provider.officialEmail || provider.user?.email || "No official email"}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      {website ? (
                        <a
                          href={website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-[190px] items-center gap-1.5 text-indigo-700 hover:text-indigo-900 hover:underline"
                        >
                          <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{provider.website}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-slate-500">{provider.website || "Not provided"}</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {provider.country || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProvider(provider)}
                        disabled={!provider.verificationDocUrl}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:border-indigo-200 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:text-slate-400"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        {provider.verificationDocUrl ? "View PDF" : "Not provided"}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedProvider(provider)}
                        className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!loading && providers.length === 0 && !error && (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-3 font-semibold text-slate-800">You’re all caught up</p>
                    <p className="mt-1 text-sm text-slate-500">There are no providers awaiting verification.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProvider && (
        <ProviderReviewModal
          provider={selectedProvider}
          onClose={() => setSelectedProvider(null)}
          onDecision={decideProvider}
        />
      )}
    </section>
  );
}
