import React from 'react';
import Badge from './Badge';

export const SectionHeader = ({
  badge,
  badgeIcon,
  title,
  subtitle,
  centered = true,
  className = '',
  titleClassName = '',
  subtitleClassName = '',
  badgeVariant = 'forest'
}) => {
  return (
    <div className={`max-w-3xl ${centered ? 'mx-auto text-center' : ''} ${className}`}>
      {badge && (
        <div className={`mb-3.5 flex ${centered ? 'justify-center' : 'justify-start'}`}>
          <Badge variant={badgeVariant} icon={badgeIcon}>
            {badge}
          </Badge>
        </div>
      )}
      <h2 className={`text-3xl md:text-4xl lg:text-5xl font-extrabold text-forest-900 tracking-tight leading-tight ${titleClassName}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-base md:text-lg text-stone-600 leading-relaxed ${subtitleClassName}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
