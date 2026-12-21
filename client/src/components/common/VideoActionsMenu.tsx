import { MoreVertical } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'


export interface VideoActionItem {
    label: string;
    icon: ReactNode;
    onClick: () => void;
    variant?: 'default' | 'danger';
    disabled?: boolean;
    title?: string;
}

interface VideoActionsMenuProps {
    items: VideoActionItem[];
    placement?: 'top' | 'bottom';
    className?: string;
    menuClassName?: string;
}


const VideoActionsMenu = ({
    items,
    className = '',
    menuClassName = '',
    placement = 'bottom'
}: VideoActionsMenuProps) => {

    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleOutsideClick = (e: globalThis.MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const handleToggle = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen((prev) => !prev);
    };

    const handleItemClick = (e: MouseEvent<HTMLButtonElement>, action: VideoActionItem) => {
        e.preventDefault();
        e.stopPropagation();
        if (action.disabled) return;
        setIsOpen(false);
        action.onClick();
    };

    const positionClass = placement === 'top' ? 'bottom-full mb-1' : 'top-full mt-1';
    
    return (
        <div
            ref={menuRef}
            className={`relative shrink-0 z-30 ${className}`}
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
            }}
        >
            <button
                type='button'
                onClick={handleToggle}
                className='p-1.5 rounded-full text-zinc-500 dark:text-zinc-200 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer'
                title='More actions'
                aria-label='More actions'
                aria-expanded={isOpen}
            >
                <MoreVertical size={16} />
            </button>

            {isOpen && (
                <div className={`absolute right-0 ${positionClass} min-w-44 w-max rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg py-1 z-40 ${menuClassName}`}>
                    {items.map((item) => {
                        const variantClass = item.variant === 'danger' ? 'hover:bg-red-500/10 text-red-500 hover:text-red-600' : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800';

                        return (
                            <button
                                key={item.label}
                                type='button'
                                disabled={item.disabled}
                                onClick={(e) => handleItemClick(e, item)}
                                title={item.title ?? item.label}
                                className={`w-full px-3 py-2 text-left text-xs font-medium flex items-center gap-2 whitespace-nowrap transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantClass}`}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default VideoActionsMenu