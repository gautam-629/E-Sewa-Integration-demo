import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Loader2, AlertCircle, ArrowLeft, Receipt } from 'lucide-react';

interface PaymentResult {
  status: string;
  transactionId: string;
  amount: number;
  transactionUuid: string;
}

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const [result, setResult] = useState<PaymentResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      const data = searchParams.get('data');
      if (!data) {
        setError('No payment data received');
        setLoading(false);
        return;
      }

      const response = await axios.get(`http://localhost:3001/api/complete-payment?data=${encodeURIComponent(data)}`);
      
      if (response.data.success) {
        setResult(response.data.data);
      } else {
        setError(response.data.error || 'Payment verification failed');
      }
    } catch (err) {
      setError('Failed to verify payment. Please contact support.');
      console.error('Payment verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Verifying Payment</h2>
          <p className="text-gray-600">Please wait while we confirm your transaction...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="max-w-md mx-auto text-center px-4">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Verification Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Store
          </Link>
        </div>
      </div>
    );
  }

  const isSuccess = result?.status === 'completed';

  return (
    <div className="min-h-[60vh] flex items-center justify-center py-12">
      <div className="max-w-md mx-auto text-center px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${
            isSuccess ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {isSuccess ? (
              <CheckCircle className="w-12 h-12 text-green-600" />
            ) : (
              <AlertCircle className="w-12 h-12 text-red-600" />
            )}
          </div>

          <h1 className={`text-2xl font-bold mb-4 ${
            isSuccess ? 'text-green-900' : 'text-red-900'
          }`}>
            {isSuccess ? 'Payment Successful!' : 'Payment Failed'}
          </h1>

          {result && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
              <div className="flex items-center mb-3">
                <Receipt className="w-4 h-4 text-gray-500 mr-2" />
                <span className="font-medium text-gray-900">Transaction Details</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-medium">NPR {result.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction ID:</span>
                  <span className="font-medium font-mono">{result.transactionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-medium capitalize ${
                    isSuccess ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {result.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">UUID:</span>
                  <span className="font-medium font-mono text-xs">{result.transactionUuid}</span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Link
              to="/"
              className="block w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Continue Shopping
            </Link>
            
            {isSuccess && (
              <p className="text-sm text-gray-600">
                Thank you for your purchase! You will receive a confirmation email shortly.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;