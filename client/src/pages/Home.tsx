import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useInView } from 'react-intersection-observer'
import { Link, useNavigate } from 'react-router'
import { useGetVideos } from '../hooks/useGetVideos.ts'
import { useAuthStore } from '../store/authStore.ts'
import type { VideoFeedItem, VideoIdStr } from '../types/types.ts'
import { formatDuration } from '../utils/formatDuration.ts'
import { format, formatDistanceToNow } from 'date-fns'
import { AlertCircle, Bookmark, MoreVertical, RefreshCw } from 'lucide-react'
import { SaveToPlaylistModal } from '../components/common/index.ts'



const Home = () => {

    const navigate = useNavigate();

    const { isAuthenticated, setLoginModalOpen } = useAuthStore();

    const [openMenuVideoId, setOpenMenuVideoId] = useState<VideoIdStr | null>(null);
    const [playlistTargetVideoId, setPlaylistTargetVideoId] = useState<VideoIdStr | null>(null);

    const activeMenuRef = useRef<HTMLDivElement | null>(null);

    const {
        data,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError
    } = useGetVideos({ limit: 10 });

    const { ref: sentinelRef, inView } = useInView({ threshold: 0.1 });

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

    useEffect(() => {
        if (!openMenuVideoId) return;

        const handleOutsideClick = (e: globalThis.MouseEvent) => {
            if (activeMenuRef.current && !activeMenuRef.current.contains(e.target as Node)) {
                setOpenMenuVideoId(null);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [openMenuVideoId]);

    const handleToggleVideoMenu = (e: MouseEvent, videoId: VideoIdStr) => {
        e.preventDefault();
        e.stopPropagation();
        setOpenMenuVideoId((prev) => (prev === videoId ? null : videoId));
    };

    const handleOpenSaveToPlaylist = (e: MouseEvent, videoId: VideoIdStr) => {
        e.preventDefault();
        e.stopPropagation();
        setOpenMenuVideoId(null);

        if (!isAuthenticated) {
            setLoginModalOpen(true);
            return;
        }

        setPlaylistTargetVideoId(videoId);
    };

    const videos: VideoFeedItem[] = data?.pages.flatMap((page) => page.docs) || [];

    const renderSkeletons = (count: number) => (
        <>
            {[...Array(count)].map((_, i) => (
                <div key={`skeleton-${i}`} className='flex flex-col gap-3'>
                    <div className='aspect-video bg-zinc-200 dark:bg-zinc-800 rounded-2xl animate-pulse' />
                    <div className='flex gap-3 animate-pulse'>
                        <div className='w-10 h-10 rounded-full bg-zinc-300 dark:bg-zinc-700 shrink-0' />
                        <div className='flex flex-col gap-2 w-full'>
                            <div className='h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4' />
                            <div className='h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2' />
                        </div>
                    </div>
                </div>
            ))}
        </>
    );

    if (isError) {
        return (
            <div className='p-6 flex flex-col items-center justify-center min-h-[50vh] text-center'>
                <h2 className='text-xl font-semibold text-red-500 mb-2'>Something went wrong</h2>
                <p className='text-zinc-500 text-sm max-w-md'>
                    {error?.message || 'Failed to populate feed. Check your database connection.'}
                </p>
            </div>
        );
    }

    return (
        <>
            <section className='p-6'>
                <h1 className='text-2xl font-bold mb-6'>Recommended for you</h1>
                
                {/* Video Grid */}
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
                    
                    {/* Initial Loading Skeletons */}
                    {isLoading && renderSkeletons(8)}
    
                    {/* Real video cards */}
                    {!isLoading && videos.map((video) => {
                        const isThisMenuOpen = openMenuVideoId === video._id;
    
                        return (
                            <div 
                                key={video._id} 
                                className='flex flex-col gap-3 cursor-pointer group hover:bg-purple-600/10 dark:hover:bg-purple-600/10 duration-300 ease-out transition-colors rounded-3xl p-3'
                                title={video.title}
                                onClick={() => {
                                    if (!isAuthenticated) {
                                        setLoginModalOpen(true);
                                        return;
                                    }
                                    navigate(`/watch/${video._id}`);
                                }}
                            >
                                {/* Thumbnail Container */}
                                <div className='aspect-video relative overflow-hidden bg-zinc-100 dark:bg-zinc-900 rounded-2xl'>
                                    <img 
                                        src={video.thumbnail} 
                                        alt={video.title}
                                        className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out'
                                        loading='lazy'
                                    />
                                    {/* Duration badge */}
                                    <span className='absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-0.5 rounded font-medium'>
                                        {formatDuration(video.duration)}
                                    </span>
                                </div>
        
                                {/* Metadata Row */}
                                <div className='flex gap-3'>
                                    <img 
                                        src={video.owner.avatar} 
                                        alt={video.owner.username}
                                        className='size-10 rounded-full object-cover bg-zinc-200 shrink-0'
                                    />
    
                                    {/* Metadata + right-aligned 3-dot button */}
                                    <div className='flex items-start justify-between gap-2 w-full min-w-0'>
                                        <div className='flex flex-col min-w-0 flex-1'>
                                            <h3 className='text-sm font-semibold line-clamp-2 text-zinc-900 dark:text-zinc-100 leading-tight mb-1'>
                                                {video.title}
                                            </h3>
                                            <Link 
                                                to={`/c/${video.owner.username}`}
                                                className='text-xs text-zinc-500 dark:text-zinc-400 truncate hover:text-black hover:dark:text-white'
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    if (!isAuthenticated) {
                                                        setLoginModalOpen(true);
                                                        return;
                                                    }
                                                }}
                                            >
                                                {video.owner.firstName}{' '}{video.owner.lastName}
                                            </Link>
                                            <p
                                                className='text-xs text-zinc-500 dark:text-zinc-400 mt-0.5'
                                                title={format(video.createdAt, 'EEE, MMM dd, yyyy, HH:mm:ss O')}
                                            >
                                                {video.views} views &bull; {formatDistanceToNow(new Date(video.createdAt), { addSuffix: true, includeSeconds: true })}
                                            </p>
                                        </div>
    
                                        <div
                                            ref={isThisMenuOpen ? activeMenuRef : null}
                                            className='relative shrink-0'
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                            }}
                                        >
                                            <button
                                                type='button'
                                                onClick={(e) => handleToggleVideoMenu(e, video._id)}
                                                className='p-1.5 rounded-full text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer'
                                                title='More actions'
                                                aria-label='More actions'
                                            >
                                                <MoreVertical size={16} />
                                            </button>
    
                                            {isThisMenuOpen && (
                                                <div className='absolute right-0 bottom-full mb-1 w-44 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg py-1 z-20'>
                                                    <button
                                                        type='button'
                                                        onClick={(e) => handleOpenSaveToPlaylist(e, video._id)}
                                                        className='w-full px-3 py-2 text-left text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer'
                                                    >
                                                        <Bookmark size={14} /> Save to playlist
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
    
                    {/* Append incremental loading items cleanly during scroll paginations */}
                    {isFetchingNextPage && !isFetchNextPageError && renderSkeletons(4)}
                </div>

                {/* Next page error retry banner */}
                {isFetchNextPageError && (
                    <div className='flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 mt-6 rounded-2xl border border-red-500/20 bg-red-500/5 text-xs text-red-600 dark:text-red-400'>
                        <span className='inline-flex items-center gap-2 font-medium'>
                            <AlertCircle size={15} className='shrink-0' />
                            Failed to load more videos.
                        </span>
                        <button
                            type='button'
                            onClick={() => (fetchNextPage as () => void)()}
                            className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 font-semibold transition-colors cursor-pointer'
                        >
                            <RefreshCw size={13} />
                            Retry
                        </button>
                    </div>
                )}
    
                {/* Zero State Check (Hidden if loading or if items exist) */}
                {!isLoading && videos.length === 0 && (
                    <div className='flex flex-col items-center justify-center min-h-[30vh] text-center mt-6'>
                        <h2 className='text-xl font-semibold text-zinc-400 mb-2'>No videos found</h2>
                        <p className='text-zinc-500 text-sm'>Be the first to publish content to the platform!</p>
                    </div>
                )}
    
                {/* Invisible tracking sentinel element used by the intersection observer loop */}
                <div ref={sentinelRef} className='h-10 w-full mt-4' />
            </section>
    
            <SaveToPlaylistModal 
                isOpen={Boolean(playlistTargetVideoId)}
                onClose={() => setPlaylistTargetVideoId(null)}
                videoId={playlistTargetVideoId}
            />
        </>
    )
}

export default Home