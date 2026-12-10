import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MoreVertical } from 'lucide-react';

const OverflowMenu = ({ items, label = 'More actions', className = '' }) => {
  const menuId = useId();
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 8, left: 8 });

  useLayoutEffect(() => {
    if (!open || !buttonRef.current || !menuRef.current) return undefined;

    const updatePosition = () => {
      const bounds = buttonRef.current.getBoundingClientRect();
      const menuWidth = Math.min(224, window.innerWidth - 16);
      const menuHeight = Math.min(menuRef.current.scrollHeight, window.innerHeight - 16);
      const left = Math.max(8, Math.min(bounds.right - menuWidth, window.innerWidth - menuWidth - 8));
      const top = bounds.bottom + menuHeight + 8 > window.innerHeight
        ? Math.max(8, bounds.top - menuHeight - 8)
        : Math.min(bounds.bottom + 8, window.innerHeight - menuHeight - 8);

      setPosition({ top, left });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, items.length]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!buttonRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selectItem = (item) => {
    setOpen(false);
    item.onSelect?.();
  };

  return (
    <div className={`inline-flex ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm font-bold text-forest-900 shadow-sm hover:bg-forest-50 focus:outline-none focus:ring-2 focus:ring-fresh-500"
      >
        <MoreVertical className="h-5 w-5" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={label}
          style={{ top: position.top, left: position.left }}
          className="fixed z-[90] w-56 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-2xl border border-forest-100 bg-white p-2 shadow-xl max-h-[min(70vh,28rem)]"
        >
          {items.map((item, index) => {
            if (item.separator) {
              return <div key={`separator-${index}`} role="separator" className="my-1 border-t border-stone-100" />;
            }

            const Icon = item.icon;
            const itemClassName = `flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              item.destructive
                ? 'text-red-700 hover:bg-red-50'
                : 'text-stone-800 hover:bg-forest-50 hover:text-forest-900'
            }`;
            const content = (
              <>
                {Icon && <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />}
                <span>{item.label}</span>
              </>
            );

            if (item.to) {
              return (
                <Link
                  key={item.key || item.label}
                  to={item.to}
                  role="menuitem"
                  onClick={() => selectItem(item)}
                  className={itemClassName}
                >
                  {content}
                </Link>
              );
            }

            if (item.href) {
              return (
                <a
                  key={item.key || item.label}
                  href={item.href}
                  role="menuitem"
                  onClick={() => selectItem(item)}
                  className={itemClassName}
                >
                  {content}
                </a>
              );
            }

            return (
              <button
                key={item.key || item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => selectItem(item)}
                className={itemClassName}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OverflowMenu;
