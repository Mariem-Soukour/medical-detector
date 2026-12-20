import React from "react";

interface InfoRowProps {
  label: string;
  value?: string | null;
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value }) => {
  return (
    <div className="py-2">
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className="text-sm text-gray-900 mt-1">{value || "Non spécifié"}</p>
    </div>
  );
};

export default InfoRow;
