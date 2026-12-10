import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  iconPosition = 'left',
  onClick,
  type = 'button',
  disabled = false,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variants = {
    primary: 'bg-forest-700 hover:bg-forest-800 text-white shadow-md hover:shadow-lg focus:ring-forest-600',
    accent: 'bg-fresh-500 hover:bg-fresh-600 text-white shadow-md hover:shadow-lg focus:ring-fresh-400',
    secondary: 'bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-200 focus:ring-forest-500',
    outline: 'border-2 border-forest-700 text-forest-700 hover:bg-forest-50 focus:ring-forest-600',
    white: 'bg-white text-forest-800 hover:bg-cream-100 shadow-md hover:shadow-lg focus:ring-white border border-stone-100',
    ghost: 'text-stone-700 hover:text-forest-700 hover:bg-forest-50 focus:ring-forest-500'
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-5 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5 font-bold',
    xl: 'text-lg px-8 py-4 gap-3 font-bold'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />}
      <span>{children}</span>
      {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />}
    </button>
  );
};

export default Button;
