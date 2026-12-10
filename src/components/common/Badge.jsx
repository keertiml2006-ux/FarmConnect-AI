import React from 'react';

export const Badge = ({
  children,
  variant = 'forest',
  size = 'md',
  className = '',
  icon: Icon
}) => {
  const variants = {
    forest: 'bg-forest-100 text-forest-800 border-forest-200',
    fresh: 'bg-fresh-100 text-fresh-700 border-fresh-200',
    cream: 'bg-cream-200 text-forest-900 border-cream-300',
    amber: 'bg-amber-100 text-amber-800 border-amber-200',
    white: 'bg-white/90 text-forest-800 border-white/50 backdrop-blur-sm shadow-sm'
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-0.5',
    md: 'text-xs md:text-sm px-3.5 py-1',
    lg: 'text-sm px-4 py-1.5'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${variants[variant] || variants.forest} ${sizes[size] || sizes.md} ${className}`}>
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
