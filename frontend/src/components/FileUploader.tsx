import { useRef, useState } from "react";

interface FileUploaderProps {
  onUpload: (files: File[]) => Promise<string | void>;
}

export function FileUploader({ onUpload }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setStatus(null);
    try {
      const message = await onUpload(Array.from(files));
      setStatus(message ?? "Documents processed successfully!");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload failed";
      setStatus(message);
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg transition hover:border-white/20 hover:bg-white/[0.08]">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/40">Knowledge base</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Upload PDFs</h2>
          <p className="text-sm text-white/60">
            Add one or more documents to give the assistant fresh context.
          </p>
        </div>
        <label className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 focus:ring-offset-black">
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            multiple
            className="hidden"
            onChange={(event) => handleFiles(event.target.files)}
          />
          {isUploading ? "Uploading…" : "Select PDFs"}
        </label>
      </div>
      {status && (
        <p className="mt-4 text-sm text-white/75" role="status">
          {status}
        </p>
      )}
    </div>
  );
}

