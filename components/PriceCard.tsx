
import React from 'react';
import { PriceData } from '../types';

interface PriceCardProps {
  data: PriceData | null;
  loading: boolean;
  icon: React.ReactNode;
}

const PriceCard: React.FC<PriceCardProps> = ({ data, loading, icon }) => {
  if (loading) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-pulse">
        <div className="flex justify-between items-start mb-4">
          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
          <div className="w-16 h-6 bg-gray-200 rounded"></div>
        </div>
        <div className="w-32 h-8 bg-gray-200 rounded mb-2"></div>
        <div className="w-24 h-4 bg-gray-100 rounded"></div>
      </div>
    );
  }

  if (!data) return null;

  const isPositive = data.change.includes('+');
  const isNegative = data.change.includes('-');

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
          {icon}
        </div>
        <span className={`text-sm font-bold px-2 py-1 rounded ${
          isPositive ? 'bg-green-50 text-green-600' : 
          isNegative ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-600'
        }`}>
          {data.change}
        </span>
      </div>
      <h3 className="text-gray-500 text-sm font-medium mb-1">{data.label}</h3>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-gray-800">
          {parseInt(data.price).toLocaleString('fa-IR')}
        </span>
        <span className="text-sm text-gray-400 font-normal">{data.unit}</span>
      </div>
      <p className="text-[10px] text-gray-400 mt-4 text-left">بروزرسانی: {data.lastUpdate}</p>
    </div>
  );
};

export default PriceCard;
