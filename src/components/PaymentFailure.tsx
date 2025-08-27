import React from 'react';
import { Link } from 'react-router-dom';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';

const PaymentFailure = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center py-12">
      <div className="max-w-md mx-auto text-center px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
            <XCircle className="w-12 h-12 text-red-600" />
          </div>

          <h1 className="text-2xl font-bold text-red-900 mb-4">Payment Failed</h1>
          
          <p className="text-gray-600 mb-6">
            Your payment could not be processed. This could be due to insufficient funds, 
            network issues, or other technical problems.
          </p>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-red-900 mb-2">What you can do:</h3>
            <ul className="text-sm text-red-700 text-left space-y-1">
              <li>• Check your account balance</li>
              <li>• Verify your payment details</li>
              <li>• Try again with a different payment method</li>
              <li>• Contact your bank if the issue persists</li>
            </ul>
          </div>

          <div className="space-y-3">
            <Link
              to="/"
              className="block w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Link>
            
            <Link
              to="/"
              className="block w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Return to Store
            </Link>
          </div>

          <p className="text-xs text-gray-500 mt-4">
            If you continue to experience issues, please contact our support team.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailure;