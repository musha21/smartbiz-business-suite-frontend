import React from 'react';
import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react';

const iconMap = {
  info: Info,
  success: CheckCircle,
  warning: AlertCircle,
  error: XCircle,
};

const colorMap = {
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  success: 'bg-green-50 border-green-200 text-green-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  error: 'bg-red-50 border-red-200 text-red-800',
};

export function Alert({ children, variant = 'info', className = '' }) {
  const Icon = iconMap[variant] || Info;
  const colors = colorMap[variant] || colorMap.info;

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border ${colors} ${className}`}>
      <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
      <div className="flex-1">{children}</div>
    </div>
  );
}

export function AlertTitle({ children, className = '' }) {
  return (
    <h4 className={`font-medium mb-1 ${className}`}>
      {children}
    </h4>
  );
}

export function AlertDescription({ children, className = '' }) {
  return (
    <p className={`text-sm opacity-90 ${className}`}>
      {children}
    </p>
  );
}
