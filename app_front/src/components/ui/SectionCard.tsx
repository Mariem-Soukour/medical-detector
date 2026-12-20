import React from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const SectionCard: React.FC<SectionCardProps> = ({
  title,
  icon,
  action,
  children,
  className,
}) => {
  return (
    <div className={cn("bg-white rounded-lg shadow-md border border-gray-100", className)}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          {icon && <div className="text-gray-700">{icon}</div>}
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        </div>
        {action && <div>{action}</div>}
      </div>
      
      {/* Content */}
      <div className="px-6 py-4">
        {children}
      </div>
    </div>
  );
};

export default SectionCard;
