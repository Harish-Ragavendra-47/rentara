import React from 'react';

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => {
  return (
    <div className="bg-white border border-border rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-olive/30 border-t-olive animate-spin" />
      <p className="text-sm text-muted font-medium">{label}</p>
    </div>
  );
};
