import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Image, X, FileAudio } from 'lucide-react';

interface UploadZoneProps { onUpload: (file: File) => void; accept?: string; type?: 'image' | 'audio'; isLoading?: boolean; }

export default function UploadZone({ onUpload, accept = 'image/*', type = 'image', isLoading }: UploadZoneProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File) => {
    setFileName(file.name);
    if (type === 'image') { const reader = new FileReader(); reader.onload = e => setPreview(e.target?.result as string); reader.readAsDataURL(file); }
    onUpload(file);
  }, [onUpload, type]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const file = e.dataTransfer.files[0]; if (file) handleFile(file);
  }, [handleFile]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) handleFile(file); };
  const clear = () => { setPreview(null); setFileName(''); };

  if (preview || fileName) {
    return (
      <div className="relative p-6 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
        <button onClick={clear} className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
        {preview && <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-xl mb-4" />}
        {!preview && fileName && (
          <div className="flex items-center justify-center gap-3 py-8">
            <FileAudio className="w-10 h-10 text-purple-400" />
            <span className="text-gray-300">{fileName}</span>
          </div>
        )}
        {isLoading && (
          <div className="mt-4">
            <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div animate={{ x: ['-100%', '100%'] }} transition={{ duration: 1.5, repeat: Infinity }} className="h-full w-1/3 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500" />
            </div>
            <p className="text-sm text-cyan-400 text-center mt-2">Analyzing with AI...</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div onDragOver={e => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}
      className={`relative p-12 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${isDragging ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-white/10 bg-[#0c1020]/40 hover:border-white/20 hover:bg-white/[0.02]'}`}>
      <input type="file" accept={accept} onChange={handleInput} className="absolute inset-0 opacity-0 cursor-pointer" />
      <div className="text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-4">
          {type === 'image' ? <Image className="w-7 h-7 text-cyan-400" /> : <Upload className="w-7 h-7 text-cyan-400" />}
        </div>
        <p className="text-white font-medium mb-1">Drop your {type === 'image' ? 'screenshot' : 'audio file'} here</p>
        <p className="text-sm text-gray-500">or click to browse • Max {type === 'image' ? '10MB' : '25MB'}</p>
        <p className="text-xs text-gray-600 mt-2">{type === 'image' ? 'JPEG, PNG, GIF, WebP' : 'MP3, WAV, OGG, WebM'}</p>
      </div>
    </div>
  );
}
