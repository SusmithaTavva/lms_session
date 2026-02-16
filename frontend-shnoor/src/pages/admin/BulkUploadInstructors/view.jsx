import React from "react";
import {
  Upload,
  Download,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  Users,
  FileCheck,
  Loader2,
} from "lucide-react";

const BulkUploadView = ({
  file,
  loading,
  results,
  error,
  handleFileSelect,
  handleUpload,
  handleDownloadTemplate,
  handleReset,
  handleCancel,
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-[var(--color-indigo-600)] animate-spin" />
          <p className="text-slate-500 font-medium tracking-tight">
            Processing CSV file...
          </p>
          <p className="text-sm text-slate-400">
            This may take a few moments
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 w-full h-full flex flex-col font-sans">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-[var(--color-indigo-600)] flex items-center justify-center shadow-sm border border-indigo-100">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Bulk Upload Instructors
            </h2>
            <p className="text-base text-slate-500 font-medium">
              Upload CSV file to add multiple instructors at once
            </p>
          </div>
        </div>

        <div className="p-8">
          {/* Instructions */}
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
              <FileCheck size={18} />
              Instructions
            </h3>
            <ul className="text-sm text-blue-800 space-y-1 ml-6 list-disc">
              <li>Download the CSV template below</li>
              <li>Fill in instructor details (required: fullName, email, subject)</li>
              <li>Phone and bio are optional fields</li>
              <li>Email addresses must be unique</li>
              <li>Maximum file size: 5MB</li>
            </ul>
          </div>

          {/* Download Template Button */}
          <div className="mb-8">
            <button
              onClick={handleDownloadTemplate}
              className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors border border-slate-200"
            >
              <Download size={20} />
              Download CSV Template
            </button>
          </div>

          {/* File Upload Area */}
          <div className="mb-6">
            <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-3 block">
              Select CSV File
            </label>
            <div className="relative">
              <input
                id="csv-file-input"
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label
                htmlFor="csv-file-input"
                className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-indigo-500 hover:bg-indigo-50/50 transition-all"
              >
                <Upload className="w-12 h-12 text-slate-400 mb-3" />
                <p className="text-slate-600 font-bold mb-1">
                  Click to select CSV file
                </p>
                <p className="text-sm text-slate-400">or drag and drop</p>
              </label>
            </div>

            {file && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="text-green-600" size={24} />
                  <div>
                    <p className="font-bold text-green-900">{file.name}</p>
                    <p className="text-sm text-green-700">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="text-green-600 hover:text-green-800"
                >
                  <X size={20} />
                </button>
              </div>
            )}
          </div>

          {/* Error Display */}
          {error && !results && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
              <div>
                <p className="font-bold text-red-900">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Results Display */}
          {results && (
            <div className="mb-6 space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-sm text-blue-600 font-bold uppercase tracking-wide">
                    Total Processed
                  </p>
                  <p className="text-3xl font-black text-blue-900">
                    {results.summary?.total || 0}
                  </p>
                </div>
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                  <p className="text-sm text-green-600 font-bold uppercase tracking-wide">
                    Successful
                  </p>
                  <p className="text-3xl font-black text-green-900">
                    {results.summary?.successful || 0}
                  </p>
                </div>
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-sm text-red-600 font-bold uppercase tracking-wide">
                    Failed
                  </p>
                  <p className="text-3xl font-black text-red-900">
                    {results.summary?.failed || 0}
                  </p>
                </div>
              </div>

              {/* Success Details */}
              {results.successful && results.successful.length > 0 && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                  <h4 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                    <CheckCircle2 size={18} />
                    Successfully Added ({results.successful.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {results.successful.map((item, index) => (
                      <div
                        key={index}
                        className="text-sm text-green-800 bg-white p-3 rounded-lg"
                      >
                        <p className="font-bold">{item.fullName}</p>
                        <p className="text-green-600">{item.email}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Error Details */}
              {results.errors && results.errors.length > 0 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                  <h4 className="font-bold text-red-900 mb-3 flex items-center gap-2">
                    <AlertCircle size={18} />
                    Errors ({results.errors.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {results.errors.map((error, index) => (
                      <div
                        key={index}
                        className="text-sm bg-white p-3 rounded-lg"
                      >
                        <p className="font-bold text-red-900">
                          Row {error.row}
                        </p>
                        <p className="text-red-700">{error.error}</p>
                        {error.data && (
                          <p className="text-red-600 text-xs mt-1">
                            Data: {JSON.stringify(error.data)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200 text-sm"
            >
              Back to Dashboard
            </button>
            {results && (
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200 text-sm"
              >
                Upload Another File
              </button>
            )}
            {file && !results && (
              <button
                onClick={handleUpload}
                disabled={loading}
                className="px-8 py-3 bg-[var(--color-primary)] hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg shadow-slate-900/10 transform transition-all active:scale-[0.98] text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Upload size={18} />
                Upload CSV
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkUploadView;
