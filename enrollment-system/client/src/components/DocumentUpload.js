import React, { useState } from 'react';
import { Upload, File, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const DocumentUpload = ({ onDocumentsChange, initialDocuments = {} }) => {
  const [documents, setDocuments] = useState(initialDocuments);
  const [uploading, setUploading] = useState({});
  const [enrollmentId, setEnrollmentId] = useState(null);

  const requiredDocuments = [
    {
      key: 'transcript',
      label: 'High School Transcript',
      description: 'Official transcript from your previous school',
      required: true
    },
    {
      key: 'birth_certificate',
      label: 'Birth Certificate',
      description: 'Official birth certificate or NSO copy',
      required: true
    },
    {
      key: 'good_moral',
      label: 'Certificate of Good Moral Character',
      description: 'From your previous school or barangay',
      required: true
    },
    {
      key: 'medical_certificate',
      label: 'Medical Certificate',
      description: 'Physical examination certificate',
      required: true
    },
    {
      key: 'id_photo',
      label: '2x2 ID Photo',
      description: 'Recent passport size photo',
      required: true
    },
    {
      key: 'additional_docs',
      label: 'Additional Documents',
      description: 'Any other supporting documents',
      required: false
    }
  ];

  const handleFileUpload = async (documentKey, file) => {
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPEG, PNG, and PDF files are allowed');
      return;
    }

    setUploading(prev => ({ ...prev, [documentKey]: true }));

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentKey);
      
      // Add enrollmentId if we have one
      if (enrollmentId) {
        formData.append('enrollmentId', enrollmentId);
      }

      const response = await fetch('/api/enrollment/upload-document', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      
      // Store enrollmentId if returned from backend
      if (result.enrollmentId && !enrollmentId) {
        setEnrollmentId(result.enrollmentId);
      }
      
      const updatedDocuments = {
        ...documents,
        [documentKey]: {
          filename: file.name,
          url: result.url,
          uploadedAt: new Date().toISOString(),
          size: file.size,
          type: file.type
        }
      };

      setDocuments(updatedDocuments);
      onDocumentsChange(updatedDocuments);
      toast.success(`${requiredDocuments.find(doc => doc.key === documentKey)?.label} uploaded successfully`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload document. Please try again.');
    } finally {
      setUploading(prev => ({ ...prev, [documentKey]: false }));
    }
  };

  const removeDocument = (documentKey) => {
    const updatedDocuments = { ...documents };
    delete updatedDocuments[documentKey];
    setDocuments(updatedDocuments);
    onDocumentsChange(updatedDocuments);
    toast.success('Document removed');
  };

  const getDocumentStatus = (documentKey) => {
    const doc = documents[documentKey];
    const required = requiredDocuments.find(d => d.key === documentKey)?.required;
    
    if (doc) {
      return { uploaded: true, required };
    }
    return { uploaded: false, required };
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          Required Documents
        </h3>
        <p className="text-blue-700 text-sm">
          Please upload all required documents for enrollment verification. 
          Files must be in JPEG, PNG, or PDF format and less than 5MB.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {requiredDocuments.map((doc) => {
          const { uploaded, required } = getDocumentStatus(doc.key);
          const isUploading = uploading[doc.key];
          const document = documents[doc.key];

          return (
            <div
              key={doc.key}
              className={`border-2 border-dashed rounded-lg p-4 transition-colors ${
                uploaded
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-300 hover:border-blue-400'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium text-gray-900">
                      {doc.label}
                      {required && <span className="text-red-500 ml-1">*</span>}
                    </h4>
                    {uploaded && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">
                    {doc.description}
                  </p>

                  {uploaded ? (
                    <div className="bg-white rounded border p-3">
                      <div className="flex items-center space-x-2">
                        <File className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-medium text-gray-700">
                          {document.filename}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500">
                          {(document.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                        <button
                          onClick={() => removeDocument(doc.key)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <label className="cursor-pointer">
                        <div className="flex items-center justify-center w-full h-20 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors">
                          {isUploading ? (
                            <div className="flex items-center space-x-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                              <span className="text-sm text-gray-600">Uploading...</span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center space-y-1">
                              <Upload className="h-6 w-6 text-gray-400" />
                              <span className="text-sm text-gray-600">
                                Click to upload
                              </span>
                            </div>
                          )}
                        </div>
                        <input
                          type="file"
                          className="hidden"
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => handleFileUpload(doc.key, e.target.files[0])}
                          disabled={isUploading}
                        />
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-yellow-900">Important Notes</h4>
            <ul className="mt-2 text-sm text-yellow-800 space-y-1">
              <li>• All documents must be clear and legible</li>
              <li>• Original documents may be required for verification</li>
              <li>• Applications will not be processed without required documents</li>
              <li>• You can update documents before final submission</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentUpload;
