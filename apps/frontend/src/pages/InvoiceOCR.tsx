import { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Eye, Sparkles, CheckCircle, Loader2, Camera, X } from 'lucide-react';
import { invoiceAPI } from '../services/api';
import { formatDate } from '../lib/utils';

export default function InvoiceOCR() {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: invoicesData, refetch } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => invoiceAPI.list().then(r => r.data.data),
  });

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      alert('Please upload an image or PDF file');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('invoice', file);
      const res = await invoiceAPI.upload(formData);
      setResult(res.data.data.invoice);
      refetch();
    } catch {
      alert('Failed to process invoice. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Invoice Digitization</h1>
        <p className="text-sm text-gray-500">Upload invoices — Sarvam AI extracts all data automatically</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Upload Area */}
        <div className="space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              dragging ? 'border-[#00BAF2] bg-[#00BAF2]/5 scale-[1.02]' : 'border-gray-200 hover:border-[#00BAF2] hover:bg-[#00BAF2]/5'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            {uploading ? (
              <div className="space-y-3">
                <Loader2 className="w-12 h-12 text-[#00BAF2] mx-auto animate-spin" />
                <div>
                  <p className="font-semibold text-gray-700">Processing with Sarvam AI...</p>
                  <p className="text-sm text-gray-500">Extracting vendor, items, GST & totals</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-16 h-16 bg-[#00BAF2]/10 rounded-2xl flex items-center justify-center mx-auto">
                  <Upload className="w-8 h-8 text-[#00BAF2]" />
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Drop invoice here or click to upload</p>
                  <p className="text-sm text-gray-400 mt-1">Supports JPG, PNG, PDF</p>
                </div>
                <div className="flex items-center justify-center gap-4 text-xs text-gray-400 pt-2">
                  <span className="flex items-center gap-1"><Camera className="w-3 h-3" /> Photo</span>
                  <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> PDF Bill</span>
                  <span className="flex items-center gap-1"><Sparkles className="w-3 h-3 text-[#00BAF2]" /> AI OCR</span>
                </div>
              </div>
            )}
          </div>

          {/* Preview */}
          {preview && !uploading && (
            <div className="relative rounded-2xl overflow-hidden border border-gray-100">
              <img src={preview} alt="Invoice" className="w-full max-h-48 object-contain bg-gray-50" />
              <button onClick={() => { setPreview(null); setResult(null); }}
                className="absolute top-2 right-2 bg-white/80 rounded-full p-1 hover:bg-white">
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          )}
        </div>

        {/* Result */}
        <div>
          {result ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <div className="p-4 bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-white" />
                <span className="text-white font-semibold text-sm">Invoice Extracted Successfully</span>
              </div>
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Vendor', value: result.vendorName },
                    { label: 'Invoice #', value: result.invoiceNumber },
                    { label: 'Date', value: formatDate(result.date) },
                    { label: 'Total', value: `₹${result.totalAmount?.toLocaleString('en-IN') || 0}` },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs text-gray-400">{label}</p>
                      <p className="text-sm font-semibold text-gray-800 truncate">{value}</p>
                    </div>
                  ))}
                </div>

                {result.items?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-2">Line Items</p>
                    <div className="space-y-1">
                      {result.items.map((item: any, i: number) => (
                        <div key={i} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-3 py-2">
                          <span className="text-gray-700 truncate max-w-[60%]">{item.name}</span>
                          <span className="text-gray-500">{item.quantity} {item.unit}</span>
                          <span className="font-semibold text-gray-800">₹{item.total?.toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-100 pt-3 space-y-1 text-xs">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span><span>₹{result.subtotal?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>GST</span><span>₹{result.gstAmount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-800">
                    <span>Total</span><span>₹{result.totalAmount?.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-gray-50 rounded-2xl border border-dashed border-gray-200 p-8 text-center">
              <Sparkles className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Upload an invoice to see extracted data here</p>
              <p className="text-xs text-gray-300 mt-1">AI will extract vendor, items, GST, and totals</p>
            </div>
          )}
        </div>
      </div>

      {/* Past Invoices */}
      {(invoicesData?.invoices || []).length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Recent Invoices ({invoicesData.invoices.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500">Vendor</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500">Invoice #</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500">Date</th>
                  <th className="text-right p-4 text-xs font-semibold text-gray-500">Total</th>
                  <th className="text-right p-4 text-xs font-semibold text-gray-500">GST</th>
                </tr>
              </thead>
              <tbody>
                {invoicesData.invoices.map((inv: any) => (
                  <tr key={inv._id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="p-4 font-medium text-gray-800">{inv.vendorName}</td>
                    <td className="p-4 text-gray-500 text-xs">{inv.invoiceNumber}</td>
                    <td className="p-4 text-gray-500 text-xs">{formatDate(inv.date)}</td>
                    <td className="p-4 text-right font-semibold text-gray-800">₹{inv.totalAmount?.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-right text-xs text-gray-500">₹{inv.gstAmount?.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
