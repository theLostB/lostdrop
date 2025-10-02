"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function PrefilledVault({ data, onBack }: { data: any, onBack?: () => void }) {
  const router = useRouter();
  const [fields, setFields] = useState<string[]>(data.fields || [""]);
  const [desc, setDesc] = useState(data.desc || "");
  const [imageFiles, setImageFiles] = useState<(File | string)[]>(data.imageFiles || []);
  const [dataFiles, setDataFiles] = useState<(File | string)[]>(data.dataFiles || []);
  const [popup, setPopup] = useState(false);

  const imageInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file instanceof File) {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload-file', { method: 'POST', body: formData });
      const result = await res.json();
      if (result.success) {
        setImageFiles(prev => {
          const copy = [...prev];
          copy[idx] = result.filename;
          if (copy[copy.length-1] !== '') copy.push('');
          return copy;
        });
      } else {
        alert('Failed to upload image: ' + (result.error || 'Unknown error'));
      }
    }
  };
  const handleAddImage = () => setImageFiles(prev => [...prev, '']);
  const handleRemoveImage = (idx: number) => {
  setImageFiles(prev => {
    const file = prev[idx];
    if (typeof file === 'string' && file) {
      fetch('/api/delete-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file })
      });
    }
    return prev.filter((_, i) => i !== idx);
  });
};

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file instanceof File) {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload-file', { method: 'POST', body: formData });
      const result = await res.json();
      if (result.success) {
        setDataFiles(prev => {
          const copy = [...prev];
          copy[idx] = result.filename;
          if (copy[copy.length-1] !== '') copy.push('');
          return copy;
        });
      } else {
        alert('Failed to upload file: ' + (result.error || 'Unknown error'));
      }
    }
  };
  const handleAddFile = () => setDataFiles(prev => [...prev, '']);
  const handleRemoveFile = (idx: number) => {
  setDataFiles(prev => {
    const file = prev[idx];
    if (typeof file === 'string' && file) {
      fetch('/api/delete-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file })
      });
    }
    return prev.filter((_, i) => i !== idx);
  });
};

  const handleAddField = (idx: number) => {
    const newFields = [...fields];
    newFields.splice(idx + 1, 0, "");
    setFields(newFields);
  };
  const handleRemoveField = (idx: number) => {
    if (fields.length <= 1) return;
    setFields(fields.filter((_, i) => i !== idx));
  };
  const handleFieldChange = (idx: number, value: string) => {
    const newFields = [...fields];
    newFields[idx] = value;
    setFields(newFields);
  };

  const [saveStatus, setSaveStatus] = useState<string|null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus(null);
    // Prepare payload
    console.log('PATCH payload code:', data.code);
    const payload: any = {
      code: data.code,
      fields,
      desc,
      imageFiles: imageFiles.filter(Boolean).map(f => typeof f === 'string' ? f : f?.name),
      dataFiles: dataFiles.filter(Boolean).map(f => typeof f === 'string' ? f : f?.name)
    };

    // Send PATCH request to update vault
    try {
      const res = await fetch('/api/save-data', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.success) {
        setSaveStatus('Vault updated successfully!');
      } else {
        setSaveStatus('Failed to update vault: ' + (result.error || 'Unknown error'));
      }
    } catch (err) {
      setSaveStatus('Failed to update vault: ' + (err as any)?.toString?.());
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.8, ease: [0.25, 0.4, 0.25, 1] }}
      className="min-h-screen w-full flex flex-col items-center justify-center bg-[#030303] text-white"
    >
      {saveStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="relative bg-[#181b20] rounded-xl shadow-2xl px-8 py-8 flex flex-col items-center min-w-[320px]">
            <button
              className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/10 transition"
              onClick={async () => {
                if (saveStatus.includes('successfully')) {
                  if (onBack) {
                    onBack();
                  } else {
                    await router.push('/');
                  }
                  setSaveStatus(null);
                } else {
                  setSaveStatus(null);
                }
              }}
              aria-label="Close"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-white/70">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-xl font-bold text-white mb-2">{saveStatus.includes('successfully') ? 'Success' : 'Error'}</h3>
            <div className="text-white/80 text-lg mb-2">{saveStatus}</div>
          </div>
        </div>
      )}
      {onBack && (
        <button
          onClick={onBack}
          className="absolute left-6 top-6 flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-200 shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-400 z-20"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          <span className="font-medium">Back</span>
        </button>
      )}
      <div className="max-w-xl w-full text-center">
        <h2 className="text-4xl font-bold mb-4">Your Vault</h2>
        <p className="text-lg text-white/70 mb-8">This is where you can access your vault.</p>
        <motion.form
          className="bg-white/5 rounded-xl shadow-lg py-2 px-4 md:px-8 flex flex-col gap-3 items-stretch mb-0"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.25, 0.4, 0.25, 1] }}
          onSubmit={handleSubmit}
        >
          {/* Dynamic Text/Link Inputs */}
          <div className="flex flex-col items-start text-left w-full gap-3">
            <label className="mb-1 font-medium text-white/80">Texts or Links</label>
            <AnimatePresence initial={false}>
              {fields.map((value, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.92, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: 10 }}
                  transition={{ duration: 0.25, ease: [0.4, 0.6, 0.2, 1] }}
                  className="flex items-center gap-2 w-full"
                  layout
                >
                  <input
                    type="text"
                    className="flex-1 px-4 py-2 rounded-lg bg-white/10 border border-white/15 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                    placeholder="Enter text or link"
                    value={value}
                    onChange={e => handleFieldChange(idx, e.target.value)}
                  />
                  {/* Add (+) Icon */}
                  <motion.button
                    type="button"
                    className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 via-indigo-400 to-rose-400 shadow-md hover:from-indigo-600 hover:to-rose-500 text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    onClick={() => handleAddField(idx)}
                    tabIndex={0}
                    aria-label="Add field"
                    whileTap={{ scale: 0.9 }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                  </motion.button>
                  {/* Remove (-) Icon, show if 2 or more fields */}
                  {fields.length > 1 && (
                    <motion.button
                      type="button"
                      className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-rose-500 via-rose-400 to-indigo-400 shadow-md hover:from-rose-600 hover:to-indigo-500 text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-rose-400"
                      onClick={() => handleRemoveField(idx)}
                      tabIndex={0}
                      aria-label="Remove field"
                      whileTap={{ scale: 0.9 }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12h12" />
                      </svg>
                    </motion.button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="flex flex-col items-start text-left">
            <label htmlFor="vault-desc" className="mb-2 font-medium text-white/80">Your Paragraph or notes</label>
            <textarea
              id="vault-desc"
              rows={4}
              className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/15 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition resize-y"
              placeholder="Enter your paragraph or notes here"
              value={desc}
              onChange={e => setDesc(e.target.value)}
            />
          </div>
          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            {/* Images Upload */}
            <div className="flex flex-col items-start text-left w-full md:w-1/2">
              <label className="mb-2 font-medium text-white/80">Your Image(s)</label>
              <div className="flex flex-col gap-2 w-full">
                {imageFiles.length === 0 && (
                  <div
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-indigo-400/60 rounded-lg bg-white/5 hover:bg-indigo-500/10 transition-colors duration-200 text-white/80 gap-2 cursor-pointer"
                    onClick={() => imageInputRefs.current[0]?.click()}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-indigo-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5v-9m0 0-3.75 3.75M12 7.5l3.75 3.75M21 16.5A2.25 2.25 0 0118.75 18.75H5.25A2.25 2.25 0 013 16.5v-9A2.25 2.25 0 015.25 5.25h13.5A2.25 2.25 0 0121 7.5v9z" />
                    </svg>
                    <div className="text-sm text-center py-2 px-3">
                      <span>Click or drag</span><br />
                      <span>an image here to upload</span>
                    </div>
                    <input
                      ref={el => { imageInputRefs.current[0] = el; }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => handleImageChange(e, 0)}
                    />
                  </div>
                )}
                {imageFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 w-full h-32 border-2 border-dashed border-indigo-400/60 rounded-lg bg-white/10 hover:bg-indigo-500/10 transition-colors duration-200 text-white/80 px-3"
                    style={{ cursor: 'pointer' }}
                    onClick={e => {
                      if ((e.target as HTMLElement).closest('button')) return;
                      imageInputRefs.current[idx]?.click();
                    }}
                  >
                    <span className="flex-1 truncate-block text-white/90 text-sm">{typeof file === "string" ? file : file?.name || "No image selected"}</span>
                    <button
                      type="button"
                      className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-rose-400 shadow hover:from-indigo-600 hover:to-rose-600 text-white transition-all"
                      onClick={e => {
                        e.stopPropagation();
                        handleAddImage();
                      }}
                      tabIndex={0}
                      aria-label="Add image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    </button>
                    {typeof file === "string" && (
                      <a
                        href={`/` + encodeURIComponent(file)}
                        download={file}
                        className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 via-indigo-400 to-rose-400 shadow-md hover:from-indigo-600 hover:to-rose-500 text-white transition-all ml-1"
                        style={{ textDecoration: 'none' }}
                        onClick={e => e.stopPropagation()}
                        title="Download image"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 6-6M12 18.75V3" />
                        </svg>
                      </a>
                    )}
                    {imageFiles.length > 0 && (
                      <button
                        type="button"
                        className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-rose-500 to-indigo-400 shadow hover:from-rose-600 hover:to-indigo-500 text-white transition-all"
                        onClick={e => {
                          e.stopPropagation();
                          handleRemoveImage(idx);
                        }}
                        tabIndex={0}
                        aria-label="Remove image"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12h12" />
                        </svg>
                      </button>
                    )}
                    <input
                      ref={el => { imageInputRefs.current[idx] = el; }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => handleImageChange(e, idx)}
                    />
                  </div>
                ))}
              </div>
            </div>
            {/* Files Upload */}
            <div className="flex flex-col items-start text-left w-full md:w-1/2">
              <label className="mb-2 font-medium text-white/80">Your File(s)</label>
              <div className="flex flex-col gap-2 w-full">
                {dataFiles.length === 0 && (
                  <div
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-rose-400/60 rounded-lg bg-white/5 hover:bg-rose-500/10 transition-colors duration-200 text-white/80 gap-2 cursor-pointer"
                    onClick={() => fileInputRefs.current[0]?.click()}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-rose-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5v-9m0 0-3.75 3.75M12 7.5l3.75 3.75M21 16.5A2.25 2.25 0 0118.75 18.75H5.25A2.25 2.25 0 013 16.5v-9A2.25 2.25 0 015.25 5.25h13.5A2.25 2.25 0 0121 7.5v9z" />
                    </svg>
                    <div className="text-sm text-center py-2 px-3">
                      <span>Click or drag</span><br />
                      <span>a file here to upload</span>
                    </div>
                    <input
                      ref={el => { fileInputRefs.current[0] = el; }}
                      type="file"
                      className="hidden"
                      onChange={e => handleFileChange(e, 0)}
                    />
                  </div>
                )}
                {dataFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 w-full h-32 border-2 border-dashed border-rose-400/60 rounded-lg bg-white/10 hover:bg-rose-500/10 transition-colors duration-200 text-white/80 px-3"
                    style={{ cursor: 'pointer' }}
                    onClick={e => {
                      if ((e.target as HTMLElement).closest('button')) return;
                      fileInputRefs.current[idx]?.click();
                    }}
                  >
                    <span className="flex-1 truncate-block text-white/90 text-sm">{typeof file === "string" ? file : file?.name || "No file selected"}</span>
                    <button
                      type="button"
                      className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-rose-400 shadow hover:from-indigo-600 hover:to-rose-600 text-white transition-all"
                      onClick={e => {
                        e.stopPropagation();
                        handleAddFile();
                      }}
                      tabIndex={0}
                      aria-label="Add file"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    </button>
                    {typeof file === "string" && (
                      <a
                        href={`/` + encodeURIComponent(file)}
                        download={file}
                        className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 via-indigo-400 to-rose-400 shadow-md hover:from-indigo-600 hover:to-rose-500 text-white transition-all ml-1"
                        style={{ textDecoration: 'none' }}
                        onClick={e => e.stopPropagation()}
                        title="Download file"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 6-6M12 18.75V3" />
                        </svg>
                      </a>
                    )}
                    {dataFiles.length > 0 && (
                      <button
                        type="button"
                        className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-rose-500 to-indigo-400 shadow hover:from-rose-600 hover:to-indigo-500 text-white transition-all"
                        onClick={e => {
                          e.stopPropagation();
                          handleRemoveFile(idx);
                        }}
                        tabIndex={0}
                        aria-label="Remove file"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12h12" />
                        </svg>
                      </button>
                    )}
                    <input
                      ref={el => { fileInputRefs.current[idx] = el; }}
                      type="file"
                      className="hidden"
                      onChange={e => handleFileChange(e, idx)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Submit Button */}
          <div className="flex justify-center mt-2">
            <button
              type="submit"
              className="px-8 py-2 rounded-full bg-gradient-to-tr from-indigo-500 to-rose-500 text-white font-semibold text-lg shadow-lg hover:from-indigo-600 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all duration-200"
            >
              Submit
            </button>
          </div>
        </motion.form>
      </div>
    </motion.div>
  );
}

