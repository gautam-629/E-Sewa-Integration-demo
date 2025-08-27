import React from 'react';
import { Shield, Lock, CreditCard } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-center space-x-3">
            <Shield className="w-8 h-8 text-green-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Secure Payments</h3>
              <p className="text-sm text-gray-600">256-bit SSL encryption</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Lock className="w-8 h-8 text-blue-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Privacy Protected</h3>
              <p className="text-sm text-gray-600">Your data is safe with us</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <CreditCard className="w-8 h-8 text-purple-600" />
            <div>
              <h3 className="font-semibold text-gray-900">eSewa Integration</h3>
              <p className="text-sm text-gray-600">Trusted payment gateway</p>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500">
            © 2025 eSewa Store Demo. This is a demonstration of payment integration.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;