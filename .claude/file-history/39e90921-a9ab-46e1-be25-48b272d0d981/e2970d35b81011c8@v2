import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, X } from 'lucide-react'

export function FileUpload({ file, onFile }) {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) onFile?.(acceptedFiles[0])
  }, [onFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: 50 * 1024 * 1024,
  })

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-2">
      {file ? (
        <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-xl">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <File size={18} className="text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white font-medium truncate">{file.name}</p>
            <p className="text-xs text-muted">{formatSize(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => onFile?.(null)}
            className="text-muted hover:text-danger transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-colors
            ${isDragActive
              ? 'border-primary/60 bg-primary/5'
              : 'border-border hover:border-primary/30 hover:bg-surface-2'
            }`}
        >
          <input {...getInputProps()} />
          <div className="w-12 h-12 bg-surface-2 rounded-xl flex items-center justify-center">
            <Upload size={20} className="text-muted" />
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-300 font-medium">
              {isDragActive ? 'Solte o arquivo aqui' : 'Arraste um arquivo ou clique para selecionar'}
            </p>
            <p className="text-xs text-muted mt-1">Imagens, vídeos, documentos — até 50MB</p>
          </div>
        </div>
      )}
    </div>
  )
}
