import React from 'react';

type BadgeType =
  | 'AVAILABLE'
  | 'CHECKED_OUT'
  | 'MAINTENANCE'
  | 'ACTIVE'
  | 'RETURNED'
  | 'OVERDUE'
  | 'ADMIN'
  | 'STAFF'
  | 'NEW'
  | 'GOOD'
  | 'FAIR'
  | 'NEEDS_REPAIR';

interface StatusBadgeProps {
  type: BadgeType | string;
  customLabel?: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, customLabel, className = '' }) => {
  let badgeStyle = 'bg-surface-container-high text-on-surface-variant border-outline-variant';
  let icon = '';
  let label = customLabel || type;

  switch (type) {
    case 'AVAILABLE':
      badgeStyle = 'bg-green-50 text-green-700 border-green-200';
      icon = 'check_circle';
      label = customLabel || 'Available';
      break;
    case 'CHECKED_OUT':
      badgeStyle = 'bg-surface-container-high text-on-surface-variant border-outline-variant';
      icon = 'schedule';
      label = customLabel || 'Checked Out';
      break;
    case 'MAINTENANCE':
      badgeStyle = 'bg-error-container text-on-error-container border-error/20';
      icon = 'report';
      label = customLabel || 'Maintenance';
      break;
    case 'ACTIVE':
      badgeStyle = 'bg-blue-50 text-primary border-blue-200';
      icon = 'schedule';
      label = customLabel || 'Active';
      break;
    case 'RETURNED':
      badgeStyle = 'bg-surface-variant text-secondary border-outline-variant';
      icon = 'check_circle';
      label = customLabel || 'Returned';
      break;
    case 'OVERDUE':
      badgeStyle = 'bg-error-container text-on-error-container border-error/20';
      icon = 'warning';
      label = customLabel || 'Overdue';
      break;
    case 'ADMIN':
      badgeStyle = 'bg-primary-fixed text-on-primary-fixed border-primary-fixed-dim';
      icon = 'shield_person';
      label = customLabel || 'Admin';
      break;
    case 'STAFF':
      badgeStyle = 'bg-surface-container-highest text-on-secondary-container border-outline-variant';
      icon = 'engineering';
      label = customLabel || 'Staff';
      break;
    case 'NEW':
      badgeStyle = 'bg-blue-50 text-blue-700 border-blue-200';
      label = customLabel || 'New';
      break;
    case 'GOOD':
      badgeStyle = 'bg-surface-container-high text-on-surface-variant border-outline-variant';
      label = customLabel || 'Good';
      break;
    case 'FAIR':
      badgeStyle = 'bg-amber-50 text-amber-800 border-amber-200';
      label = customLabel || 'Fair';
      break;
    case 'NEEDS_REPAIR':
      badgeStyle = 'bg-error-container text-on-error-container border-error/20';
      label = customLabel || 'Needs Repair';
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeStyle} ${className}`}
    >
      {icon && <span className="material-symbols-outlined text-[14px]">{icon}</span>}
      {label}
    </span>
  );
};
