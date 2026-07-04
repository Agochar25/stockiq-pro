import React, { useState } from 'react';
import BarcodeScannerComponent from 'react-qr-barcode-scanner';

export default function BarcodeScanner({ onScan, onClose }) {
  const [error, setError] = useState(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-dark-border">
          <h3 className="font-semibold text-gray-900 dark:text-white">Scan Barcode</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">X</button>
        </div>
        <div className="p-4">
          <div className="rounded-xl overflow-hidden bg-black">
            <BarcodeScannerComponent
              width="100%"
              height={300}
              onUpdate={(err, result) => {
                if (result) {
                  onScan(result.getText());
                }
                if (err && err.message !== 'No MultiFormat Readers were able to detect the code.') {
                  setError('Camera not available. Please allow camera access.');
                }
              }}
            />
          </div>
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <p className="text-blue-700 dark:text-blue-400 text-sm text-center">
              Point your camera at a product barcode
            </p>
          </div>
          {error && (
            <div className="mt-3 p-3 bg-red-50 rounded-xl">
              <p className="text-red-600 text-sm text-center">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}