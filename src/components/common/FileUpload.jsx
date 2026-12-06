import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, Trash2, CheckCircle2 } from 'lucide-react';
import { compressImage } from '../../utils/imageCompression';
import ErrorMessage from './ErrorMessage';

export default function FileUpload({
  label,
  accept = { 'application/pdf': ['.pdf'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] },
  maxSizeMB = 5,
  required = false,
  fileData,
  onFileChange,
}) {
  const [uploadError, setUploadError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles, fileRejections) => {
      setUploadError('');

      if (fileRejections.length > 0) {
        const err = fileRejections[0].errors[0];
        if (err.code === 'file-too-large') {
          setUploadError(`File exceeds maximum size of ${maxSizeMB}MB.`);
        } else if (err.code === 'file-invalid-type') {
          setUploadError('Invalid file format. Please upload allowed formats only.');
        } else {
          setUploadError(err.message);
        }
        return;
      }

      const rawFile = acceptedFiles[0];
      if (!rawFile) return;

      setIsProcessing(true);
      try {
        const { file: processedFile, originalSize, compressedSize } = await compressImage(rawFile);
        const previewUrl = processedFile.type.startsWith('image/')
          ? URL.createObjectURL(processedFile)
          : null;

        onFileChange({
          file: processedFile,
          name: processedFile.name,
          type: processedFile.type,
          originalSize,
          compressedSize,
          previewUrl,
        });
      } catch {
        setUploadError('Failed to process file. Please try again.');
      } finally {
        setIsProcessing(false);
      }
    },
    [maxSizeMB, onFileChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize: maxSizeMB * 1024 * 1024,
    multiple: false,
  });

  const formatBytes = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-800">
          {label}
          {required ? (
            <span className="ml-1.5 text-xs font-semibold text-brand-error">(Required)</span>
          ) : (
            <span className="ml-1.5 text-xs font-normal text-gray-500">(Optional)</span>
          )}
        </span>
        <span className="text-xs text-gray-500">Max {maxSizeMB}MB</span>
      </div>

      {!fileData ? (
        <div
          {...getRootProps()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-5 text-center transition-colors ${
            isDragActive
              ? 'border-brand-primary bg-blue-50'
              : 'border-gray-300 bg-gray-50 hover:border-brand-primary'
          }`}
        >
          <input {...getInputProps()} aria-label={label} />
          <UploadCloud className="mb-2 h-7 w-7 text-brand-primary" />
          <p className="text-xs font-medium text-gray-700">
            {isProcessing ? 'Compressing & optimizing...' : 'Drag & drop file here, or click to browse'}
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50/60 p-3">
          <div className="flex items-center gap-3 overflow-hidden">
            {fileData.previewUrl ? (
              <img
                src={fileData.previewUrl}
                alt={fileData.name}
                className="h-12 w-12 rounded border object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded bg-red-100 text-red-600">
                <FileText className="h-6 w-6" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{fileData.name}</p>
              <p className="flex items-center gap-1 text-xs text-brand-accent">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {fileData.originalSize !== fileData.compressedSize
                  ? `Compressed: ${formatBytes(fileData.originalSize)} → ${formatBytes(fileData.compressedSize)}`
                  : `Size: ${formatBytes(fileData.originalSize)}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onFileChange(null)}
            aria-label={`Remove ${label}`}
            className="ml-2 rounded-lg p-2 text-gray-500 hover:bg-red-100 hover:text-brand-error"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

      <ErrorMessage message={uploadError} />
    </div>
  );
}