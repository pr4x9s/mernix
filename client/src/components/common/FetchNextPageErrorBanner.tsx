import { AlertCircle, RefreshCw } from "lucide-react";

interface FetchNextPageErrorBannerProps {
    message?: string;
    onRetry: () => void;
    isRetrying?: boolean;
    compact?: boolean;
    className?: string;
}

const FetchNextPageErrorBanner = ({
    onRetry,
    className = '',
    compact = false,
    isRetrying = false,
    message = 'Failed to load more items.'
}: FetchNextPageErrorBannerProps) => {

    if (compact) {
        return (
            <div className={`flex items-center justify-between gap-2 px-3 py-2 mt-1 rounded-xl border border-red-500/20 bg-red-500/5 text-xs text-red-600 dark:text-red-400 ${className}`}>
                <span
                    className='inline-flex items-center gap-1.5 font-medium truncate'
                    title={message}
                >
                    <AlertCircle size={13} className='shrink-0' />
                    {message}
                </span>
                <button
                    type='button'
                    disabled={isRetrying}
                    onClick={onRetry}
                    className='inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 font-semibold shrink-0 transition-colors disabled:opacity-50 cursor-pointer'
                    title='Retry'
                    aria-label='Retry'
                >
                    <RefreshCw size={12} className={isRetrying ? 'animate-spin' : ''} />
                    Retry
                </button>
            </div>
        )
    }
    
    return (
        <div className={`flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 mt-6 rounded-2xl border border-red-500/20 bg-red-500/5 text-xs text-red-600 dark:text-red-400 ${className}`}>
            <span
                className='inline-flex items-center gap-2 font-medium'
                title={message}
            >
                <AlertCircle size={15} className='shrink-0' />
                {message}
            </span>
            <button
                type='button'
                disabled={isRetrying}
                onClick={onRetry}
                className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 font-semibold transition-colors disabled:opacity-50 cursor-pointer'
                title='Retry'
                aria-label='Retry'
            >
                <RefreshCw size={13} className={isRetrying ? 'animate-spin' : ''} />
                Retry
            </button>
        </div>
    )
}

export default FetchNextPageErrorBanner