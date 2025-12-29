import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, CheckCircle, XCircle, Loader2, FileSpreadsheet } from "lucide-react";
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from "framer-motion";

export default function ExcelImport({ onImportSuccess }) {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' | 'error' | null
  const [statusMessage, setStatusMessage] = useState('');

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'application/vnd.ms-excel', // .xls
        'text/csv'
      ];
      
      if (validTypes.includes(selectedFile.type) || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setUploadStatus(null);
        setStatusMessage('');
      } else {
        setUploadStatus('error');
        setStatusMessage('Alleen Excel (.xlsx, .xls) of CSV bestanden zijn toegestaan');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadStatus(null);
    setStatusMessage('');

    try {
      // Step 1: Upload the file
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      // Step 2: Extract data using Vapi structure
      const jsonSchema = {
        type: "object",
        properties: {
          chartData: {
            type: "array",
            items: {
              type: "object",
              properties: {
                date: { type: "string" },
                calls: { type: "number" },
                successRate: { type: "number" },
                avgDuration: { type: "number" },
                cost: { type: "number" }
              }
            }
          },
          assistants: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                name: { type: "string" },
                calls: { type: "number" },
                credits: { type: "number" },
                avgDuration: { type: "number" },
                successRate: { type: "number" }
              }
            }
          },
          calls: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                assistantId: { type: "string" },
                assistantName: { type: "string" },
                status: { type: "string" },
                duration: { type: "number" },
                cost: { type: "number" },
                startedAt: { type: "string" }
              }
            }
          }
        }
      };

      const extractResult = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: jsonSchema
      });

      if (extractResult.status === 'error') {
        throw new Error(extractResult.details || 'Fout bij verwerken bestand');
      }

      const importedData = extractResult.output;
      
      // Validate and format the data
      const formattedData = {
        chartData: (importedData.chartData || []).map(item => ({
          date: item.date,
          dateLabel: new Date(item.date).toLocaleDateString('nl-NL', { month: 'short', day: 'numeric' }),
          calls: item.calls || 0,
          successRate: item.successRate || 0,
          avgDuration: item.avgDuration || 0,
          cost: item.cost || 0
        })),
        assistants: importedData.assistants || [],
        calls: importedData.calls || []
      };

      // Show success and pass data to parent
      setUploadStatus('success');
      setStatusMessage(`✓ ${formattedData.chartData.length} rijen geïmporteerd`);
      
      if (onImportSuccess) {
        onImportSuccess(formattedData);
      }

      // Close after 2 seconds
      setTimeout(() => {
        setIsOpen(false);
        setFile(null);
        setUploadStatus(null);
        setStatusMessage('');
      }, 2000);

    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('error');
      setStatusMessage(error.message || 'Fout bij uploaden. Controleer het bestandsformaat.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className="bg-white/5 border-white/10 text-white hover:bg-white/10"
        onClick={() => setIsOpen(true)}
      >
        <Upload className="w-4 h-4 mr-2" />
        Import Excel
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => !isUploading && setIsOpen(false)}
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <Card className="bg-[#111318] border-white/10 p-6 max-w-md w-full">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <FileSpreadsheet className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Import Excel/CSV</h3>
                    <p className="text-sm text-gray-500">Upload analytics data</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Selecteer bestand (.xlsx, .xls, .csv)
                    </label>
                    <Input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileSelect}
                      disabled={isUploading}
                      className="bg-white/5 border-white/10 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30"
                    />
                  </div>

                  {file && (
                    <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                      <p className="text-sm text-white">
                        <FileSpreadsheet className="w-4 h-4 inline mr-2 text-blue-400" />
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  )}

                  {uploadStatus && (
                    <Alert className={`${
                      uploadStatus === 'success' 
                        ? 'bg-green-500/10 border-green-500/30' 
                        : 'bg-red-500/10 border-red-500/30'
                    }`}>
                      {uploadStatus === 'success' ? (
                        <CheckCircle className="h-4 w-4 text-green-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-400" />
                      )}
                      <AlertDescription className={`${
                        uploadStatus === 'success' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {statusMessage}
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
                    <p className="text-xs text-blue-400 font-medium mb-2">📋 Vereiste kolommen:</p>
                    <ul className="text-xs text-gray-400 space-y-1">
                      <li>• <strong>date</strong> (yyyy-MM-dd)</li>
                      <li>• <strong>calls</strong> (aantal)</li>
                      <li>• <strong>successRate</strong> (percentage)</li>
                      <li>• <strong>avgDuration</strong> (seconden)</li>
                      <li>• <strong>cost</strong> (credits)</li>
                    </ul>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <Button
                    variant="ghost"
                    onClick={() => setIsOpen(false)}
                    disabled={isUploading}
                    className="text-gray-400 hover:text-white hover:bg-white/5"
                  >
                    Annuleren
                  </Button>
                  <Button
                    onClick={handleUpload}
                    disabled={!file || isUploading}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploaden...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Importeren
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}