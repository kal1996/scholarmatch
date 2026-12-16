import { useEffect, useRef, useState } from "react";
import api from "../../api";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/zip",
  "application/octet-stream",
]);

export default function CvUploadCard() {
  const fileInput = useRef(null);
  const [cv, setCv] = useState(null);
  const [file, setFile] = useState(null);
  const [stage, setStage] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [validationReasons, setValidationReasons] = useState([]);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/student/cv/status")
      .then((response) => {
        if (active) setCv(response.data?.cv || null);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Could not load your CV status. Refresh this page to try again."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  function chooseFile(candidate) {
    if (stage === "uploading" || stage === "validating") return;
    setError("");
    setValidationReasons([]);
    if (!candidate) {
      setFile(null);
      return;
    }

    const extension = candidate.name.split(".").pop()?.toLowerCase();
    if (
      !["pdf", "docx"].includes(extension) ||
      (candidate.type && !ACCEPTED_TYPES.has(candidate.type))
    ) {
      setFile(null);
      setError("Choose a PDF or DOCX file.");
      return;
    }
    if (candidate.size > MAX_FILE_SIZE) {
      setFile(null);
      setError("The CV must be 5 MB or smaller.");
      return;
    }

    setFile(candidate);
    setStage("idle");
  }

  async function handleUpload(event) {
    event.preventDefault();
    if (!file) {
      setError("Choose a PDF or DOCX file first.");
      return;
    }

    setStage("uploading");
    setProgress(0);
    setError("");
    setValidationReasons([]);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/student/upload-cv", formData, {
        onUploadProgress: (eventProgress) => {
          if (!eventProgress.total) return;
          const nextProgress = Math.min(
            100,
            Math.round((eventProgress.loaded / eventProgress.total) * 100)
          );
          setProgress(nextProgress);
          if (nextProgress >= 100) setStage("validating");
        },
      });
      setCv(response.data?.cv || null);
      setStage("verified");
      setFile(null);
      setProgress(100);
    } catch (requestError) {
      const responseData = requestError.response?.data;
      setError(responseData?.message || "CV upload failed. Please try again.");
      setValidationReasons(responseData?.validation?.reasons || []);
      setStage("error");
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (stage === "uploading" || stage === "validating") return;
    chooseFile(event.dataTransfer.files?.[0]);
  }

  const uploading = stage === "uploading" || stage === "validating";

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-extrabold text-slate-900">Academic CV</h3>
            {cv?.isCvValidated && (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                Verified ✓
              </span>
            )}
          </div>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
            PDF or DOCX, up to 5 MB. Automated checks look for readable text, a
            contact email, at least two academic/resume sections, and 80 or more
            words. This check is not proof of authenticity.
          </p>
        </div>
        {cv?.fileName && (
          <span className="max-w-full break-all text-xs font-medium text-slate-500">
            Current: {cv.fileName}
          </span>
        )}
      </div>

      <form onSubmit={handleUpload} className="mt-4">
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-5 text-center transition ${
            dragging
              ? "border-blue-500 bg-blue-50"
              : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
          }`}
        >
          <input
            ref={fileInput}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            onChange={(event) => {
              chooseFile(event.target.files?.[0]);
              event.target.value = "";
            }}
            disabled={uploading}
          />
          <p className="text-sm font-bold text-slate-800">
            Drop your CV here or{" "}
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="text-blue-700 underline decoration-blue-300 underline-offset-2 hover:text-blue-900 disabled:opacity-50"
            >
              browse files
            </button>
          </p>
          <p className="mt-1 text-xs text-slate-500">PDF or DOCX · 5 MB maximum</p>
          {file && (
            <p className="mt-3 break-all text-xs font-semibold text-slate-700">
              Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          )}
        </div>

        {(uploading || stage === "verified") && (
          <div
            className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              stage === "verified"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border border-blue-200 bg-blue-50 text-blue-800"
            }`}
            role="status"
            aria-live="polite"
          >
            {stage === "uploading"
              ? `Uploading CV${progress ? ` — ${progress}%` : "..."}`
              : stage === "validating"
              ? "Upload complete. Automatically validating the CV content..."
              : "CV passed automated validation and is ready for provider review."}
          </div>
        )}

        {error && (
          <div
            className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            role="alert"
          >
            <p className="font-semibold">{error}</p>
            {validationReasons.length > 0 && (
              <ul className="mt-1 list-inside list-disc space-y-0.5">
                {validationReasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={!file || uploading}
            className="rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? "Processing..." : cv?.isCvValidated ? "Replace CV" : "Upload and Validate CV"}
          </button>
        </div>
      </form>
    </section>
  );
}
