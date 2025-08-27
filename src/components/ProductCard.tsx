import React, { useState } from "react";
import axios from "axios";
import { ShoppingCart, Loader2, AlertCircle, Check } from "lucide-react";

interface Item {
  _id: string;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
  description: string;
  image: string;
}

interface ProductCardProps {
  item: Item;
}

const ProductCard: React.FC<ProductCardProps> = ({ item }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePurchase = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(
        "http://localhost:3001/api/initialize-esewa",
        {
          itemId: item._id,
        }
      );

      if (response.data.success) {
        const paymentData = response.data.data;

        // Create a form and submit to eSewa
        const form = document.createElement("form");
        form.method = "POST";
        form.action = paymentData.payment_url;
        form.style.display = "none";

        // Add form fields
        const fields = {
          amount: paymentData.amount,
          total_amount: paymentData.total_amount,
          transaction_uuid: paymentData.transaction_uuid,
          product_code: paymentData.product_code,
          product_service_charge: paymentData.product_service_charge,
          product_delivery_charge: paymentData.product_delivery_charge,
          success_url: paymentData.success_url,
          failure_url: paymentData.failure_url,
          signed_field_names: paymentData.signed_field_names,
          signature: paymentData.signature,
          tax_amount: paymentData.tax_amount,
        };

        Object.entries(fields).forEach(([key, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = value.toString();
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else {
        setError(response.data.error || "Failed to initialize payment");
      }
    } catch (err) {
      setError("Payment initialization failed. Please try again.");
      console.error("Payment error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300 group">
      <div className="relative overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <Check className="w-3 h-3 mr-1" />
            In Stock
          </span>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
              {item.name}
            </h3>
            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
              {item.category}
            </span>
          </div>
          <p className="text-gray-600 text-sm line-clamp-2 mb-3">
            {item.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">
              NPR {item.price}
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-4 h-4 text-red-500 mr-2" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        <button
          onClick={handlePurchase}
          disabled={loading || !item.inStock}
          className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-4 rounded-lg font-semibold 
                     hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 
                     disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 active:scale-95
                     flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <ShoppingCart className="w-5 h-5" />
              <span>Buy with eSewa</span>
            </>
          )}
        </button>

        <p className="text-xs text-gray-500 text-center mt-2">
          Secure payment via eSewa sandbox
        </p>
      </div>
    </div>
  );
};

export default ProductCard;
