import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { format, formatDistanceToNow } from 'date-fns'
import { AlertCircle, ArrowLeft, Clock, Eye, Globe, ListVideo, Loader2, Lock, Pencil, Play, RefreshCw, Trash2 } from 'lucide-react'
import { Commet } from 'react-loading-indicators'
import { useDeletePlaylist, usePlaylistById, useRemoveVideoToPlaylist } from '../../hooks/usePlaylists.ts'
import { useAuthStore } from '../../store/authStore.ts'
import type { PlaylistIdStr, VideoIdStr } from '../../types/types.ts'
import { formatDuration } from '../../utils/formatDuration.ts'
import { Button, ConfirmationModal, PlaylistFormModal } from '../../components/common/index.ts'
import { useInView } from 'react-intersection-observer'



interface RemovingVideoTarget {
    _id: VideoIdStr;
    title: string;
}


const Playlist = () => {
    
    const { playlistId } = useParams<{ playlistId: PlaylistIdStr }>();
    const navigate = useNavigate();
    const { user } = useAuthStore();

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeletePlaylistModalOpen, setIsDeletePlaylistModalOpen] = useState(false);
    const [removingVideo, setRemovingVideo] = useState<RemovingVideoTarget | null>(null);

    const {
        data: playlistPages,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError
    } = usePlaylistById(playlistId, { limit: 10 }, Boolean(playlistId));

    const { mutate: deletePlaylist, isPending: isDeletingPlaylist } = useDeletePlaylist();
    const { mutate: removeVideoFromPlaylist, isPending: isRemovingVideo } = useRemoveVideoToPlaylist();

    const { ref: loadMoreRef, inView } = useInView({
        threshold: 0.1
    });

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);
    
    const handleConfirmDeletePlaylist = () => {
        if (!playlistId) return;

        deletePlaylist(playlistId, {
            onSuccess: () => {
                setIsDeletePlaylistModalOpen(false);
                navigate('/playlists', { replace: true });
            },
        });
    };

    const handleConfirmRemoveVideo = () => {
        if (!playlistId || !removingVideo?._id) return;

        removeVideoFromPlaylist(
            {
                playlistId,
                videoId: removingVideo._id,
            },
            {
                onSuccess: () => {
                    setRemovingVideo(null);
                },
            },
        );
    };

    if (isLoading) {
        return (
            <div className='flex items-center justify-center min-h-[70vh]'>
                <title>Loading Playlist... | Mernix</title>
                <Commet color={['#6004a7', '#7d05d9', '#9717fa', '#ad49fb']} />
            </div>
        );
    }

    const firstPageData = playlistPages?.pages[0].data;
    const playlist = firstPageData?.playlist;

    if (isError || !playlist) {
        return (
            <div className='flex flex-col items-center justify-center min-h-[70vh] text-center px-4'>
                <title>Playlist Not Found | Mernix</title>
                <div className='bg-zinc-100 dark:bg-zinc-900 p-4 rounded-full mb-4 text-zinc-400'>
                    <ListVideo size={48} />
                </div>
                <h2 className='text-xl font-bold text-zinc-900 dark:text-zinc-100'>
                    {error?.response?.data?.message || error?.message || 'Playlist Not Found'}
                </h2>
                <p className='text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm'>
                    This playlist does not exist, is private, or has been removed.
                </p>
                <Button
                    as='link'
                    to='/playlists'
                    variant='secondary'
                    size='sm'
                    fullWidth={false}
                    className='mt-5'
                    title='Back to Playlists'
                >
                    <ArrowLeft size={16} />
                    <span>Back to Playlists</span>
                </Button>
            </div>
        );
    }

    const videos = playlistPages?.pages.flatMap((page) => page.data.videos.docs) ?? [];
    const totalVideos = firstPageData?.videos?.totalDocs ?? videos.length;
    const coverThumbnail = videos[0]?.thumbnail || null;
    const isOwner = Boolean(user?._id && playlist.owner === user._id);
    const firstVideo = videos[0];

    return (
        <>
            <title>{`${playlist.name} | Mernix`}</title>

            <section className='w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-8 py-6 md:py-8 text-zinc-900 dark:text-zinc-100 animate-in fade-in duration-300'>
                <div className='flex flex-col lg:flex-row gap-6 lg:gap-8 items-start'>
                    {/* Left Sticky Playlist Summary Card */}
                    <aside className='w-full lg:w-88 xl:w-96 shrink-0 lg:sticky lg:top-6 rounded-3xl p-5 sm:p-6 bg-linear-to-b from-purple-600/15 via-zinc-100/90 to-zinc-100 dark:from-purple-900/30 dark:via-zinc-900/90 dark:to-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm'>
                        <div className='aspect-video w-full rounded-2xl overflow-hidden bg-zinc-200 dark:bg-zinc-800 relative shadow-md mb-5 group'>
                            {coverThumbnail ? (
                                <img
                                    src={coverThumbnail}
                                    alt={playlist.name}
                                    className='size-full object-cover group-hover:scale-105 transition-transform duration-300'
                                />
                            ) : (
                                <div className='size-full flex items-center justify-center text-zinc-400'>
                                    <ListVideo size={44} strokeWidth={1.5} />
                                </div>
                            )}

                            {firstVideo && (
                                <Link
                                    to={`/watch/${firstVideo._id}?list=${playlist._id}`}
                                    className='absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-semibold text-sm backdrop-blur-xs'
                                    title='Play all'
                                >
                                    <Play size={18} fill='currentColor' />
                                    <span>Play all</span>
                                </Link>
                            )}
                        </div>

                        <h1
                            className='text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 wrap-break-word'
                            title={playlist.name}
                        >
                            {playlist.name}
                        </h1>

                        <div className='flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 font-medium mt-3'>
                            <span
                                title={`${totalVideos} ${totalVideos === 1 ? 'video' : 'videos'}`}
                            >
                                {totalVideos}{' '}
                                {totalVideos === 1 ? 'video' : 'videos'}
                            </span>
                        </div>

                        <div className='flex flex-wrap items-center gap-2.5 mt-5'>
                            {firstVideo ? (
                                <Button
                                    as='link'
                                    to={`/watch/${firstVideo._id}?list=${playlist._id}`}
                                    variant='primary'
                                    size='sm'
                                    fullWidth={!isOwner}
                                    className='flex-1'
                                    title='Play all'
                                >
                                    <Play size={15} fill='currentColor' />
                                    <span>Play all</span>
                                </Button>
                            ) : (
                                <Button
                                    as='button'
                                    type='button'
                                    variant='secondary'
                                    size='sm'
                                    disabled={true}
                                    fullWidth={!isOwner}
                                    className='flex-1'
                                    title='No videos to play'
                                >
                                    <Play size={15} />
                                    <span>Play all</span>
                                </Button>
                            )}

                            {isOwner && (
                                <div className='flex items-center gap-2'>
                                    <button
                                        type='button'
                                        onClick={() => setIsEditModalOpen(true)}
                                        title='Edit playlist'
                                        aria-label='Edit playlist'
                                        className='p-2.5 rounded-full bg-white/80 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer'
                                    >
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        type='button'
                                        onClick={() =>
                                            setIsDeletePlaylistModalOpen(true)
                                        }
                                        title='Delete playlist'
                                        aria-label='Delete playlist'
                                        className='p-2.5 rounded-full bg-white/80 dark:bg-zinc-800 hover:bg-red-500/15 text-zinc-700 dark:text-zinc-200 hover:text-red-600 dark:hover:text-red-400 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer'
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {playlist.description && (
                            <p
                                className='text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800 whitespace-pre-line wrap-break-word leading-relaxed'
                                title={playlist.description}
                            >
                                {playlist.description}
                            </p>
                        )}
                    </aside>

                    {/* Right Column: Numbered Playlist Video Queue */}
                    <div className='flex-1 w-full min-w-0'>
                        {videos.length === 0 ? (
                            <div className='flex flex-col items-center justify-center py-20 text-center rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800 text-zinc-400'>
                                <ListVideo
                                    size={48}
                                    strokeWidth={1.5}
                                    className='mb-3'
                                />
                                <p className='text-base font-semibold text-zinc-700 dark:text-zinc-300'>
                                    No videos in this playlist yet
                                </p>
                                <p className='text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs'>
                                    Use the "Save to playlist" option on any video to add it here.
                                </p>
                            </div>
                        ) : (
                            <div className='flex flex-col gap-3'>
                                {videos.map((video, idx) => (
                                    <div
                                        key={video._id}
                                        className='relative flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-2xl bg-white dark:bg-zinc-900/40 border border-zinc-200/60 dark:border-zinc-800/60 hover:border-purple-500/30 hover:bg-purple-600/5 transition-all duration-200 group'
                                    >
                                        <Link
                                            to={`/watch/${video._id}?list=${playlist._id}`}
                                            className='absolute inset-0 z-10 rounded-2xl cursor-pointer'
                                        />

                                        {/* Mobile Top Row: Index + Remove Action */}
                                        <div className='flex items-center justify-between sm:hidden z-20'>
                                            <span className='text-xs font-semibold text-zinc-400 dark:text-zinc-500 select-none'>
                                                #{idx + 1}
                                            </span>

                                            {isOwner && (
                                                <button
                                                    type='button'
                                                    disabled={isRemovingVideo}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setRemovingVideo({
                                                            _id: video._id,
                                                            title: video.title,
                                                        });
                                                    }}
                                                    title='Remove from playlist'
                                                    aria-label='Remove from playlist'
                                                    className='z-30 p-1.5 rounded-xl text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50 cursor-pointer'
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>

                                        {/* Desktop/Tablet Index Number */}
                                        <span className='hidden sm:block w-6 text-center text-xs sm:text-sm font-semibold text-zinc-400 dark:text-zinc-500 shrink-0 select-none'>
                                            {idx + 1}
                                        </span>

                                        {/* Video Thumbnail */}
                                        <div className='relative aspect-video w-full sm:w-44 md:w-48 shrink-0 rounded-xl overflow-hidden bg-zinc-200 dark:bg-zinc-800'>
                                            {video.thumbnail ? (
                                                <img
                                                    src={video.thumbnail}
                                                    alt={video.title}
                                                    className='size-full object-cover group-hover:scale-105 transition-transform duration-300'
                                                    loading='lazy'
                                                />
                                            ) : (
                                                <div className='size-full flex items-center justify-center text-zinc-400'>
                                                    <Play size={24} />
                                                </div>
                                            )}

                                            <span className='absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white'>
                                                <Clock size={10} />
                                                {formatDuration(video.duration)}
                                            </span>
                                        </div>

                                        {/* Video Metadata */}
                                        <div className='flex flex-col justify-center min-w-0 flex-1 z-20'>
                                            <h3
                                                className='text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug'
                                                title={video.title}
                                            >
                                                {video.title}
                                            </h3>

                                            {video.owner && (
                                                <Link
                                                    to={`/c/${video.owner.username}`}
                                                    className='pointer-events-auto w-fit text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors mt-1 truncate max-w-full'
                                                    title={`${video.owner.firstName} ${video.owner.lastName}`}
                                                >
                                                    {video.owner.firstName}{' '}
                                                    {video.owner.lastName}
                                                </Link>
                                            )}

                                            <div className='flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-1'>
                                                <span
                                                    className='inline-flex items-center gap-1'
                                                    title={`${video.views} ${video.views === 1 ? 'view' : 'views'}`}
                                                >
                                                    <Eye size={12} />
                                                    {video.views}{' '}
                                                    {video.views === 1 ? 'view' : 'views'}
                                                </span>
                                                {video.createdAt && (
                                                    <>
                                                        &bull;
                                                        <span
                                                            title={format(video.createdAt, 'EEE, MMM dd, yyyy, HH:mm:ss O')}
                                                        >
                                                            {formatDistanceToNow(new Date(video.createdAt), {
                                                                    addSuffix: true,
                                                                    includeSeconds: true,
                                                                }
                                                            )}
                                                        </span>
                                                    </>
                                                )}
                                                {user?._id === video.owner?._id && (
                                                    <>
                                                        &bull;
                                                        {video.isPublished ? (
                                                            <>
                                                                <span
                                                                    className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium text-[11px]'
                                                                    title='Public - manage visibility in Dashboard > My Videos Feed'
                                                                >
                                                                    <Globe size={11} />
                                                                    Public
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <span
                                                                    className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium text-[11px]'
                                                                    title='Private (only visible to you) - manage in Dashboard > My Videos Feed'
                                                                >
                                                                    <Lock size={11} />
                                                                    Unlisted
                                                                </span>
                                                            </>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Tablet/Desktop Remove Video Button */}
                                        {isOwner && (
                                            <button
                                                type='button'
                                                disabled={isRemovingVideo}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setRemovingVideo({
                                                        _id: video._id,
                                                        title: video.title,
                                                    });
                                                }}
                                                title='Remove from playlist'
                                                aria-label='Remove from playlist'
                                                className='hidden sm:inline-flex z-30 shrink-0 p-2 rounded-xl text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50 cursor-pointer'
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}

                                {isFetchNextPageError ? (
                                    <div className='flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-2xl border border-red-500/20 bg-red-500/5 text-xs text-red-600 dark:text-red-400'>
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
                                ) : hasNextPage ? (
                                    <div
                                        ref={loadMoreRef}
                                        className='py-4 flex justify-center'
                                    >
                                        {isFetchingNextPage && (
                                            <Loader2
                                                size={20}
                                                className='animate-spin text-purple-600'
                                            />
                                        )}
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <PlaylistFormModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                playlist={{
                    _id: playlist._id,
                    name: playlist.name,
                    description: playlist.description || '',
                }}
            />

            <ConfirmationModal
                isOpen={isDeletePlaylistModalOpen}
                onClose={() => setIsDeletePlaylistModalOpen(false)}
                onConfirm={handleConfirmDeletePlaylist}
                isPending={isDeletingPlaylist}
                title='Delete Playlist?'
                description={
                    <>
                        Are you sure you want to delete{' '}
                        <span className='font-semibold'>{playlist.name}</span>? This action cannot be undone.
                    </>
                }
                confirmText='Delete'
            />

            <ConfirmationModal
                isOpen={Boolean(removingVideo)}
                onClose={() => setRemovingVideo(null)}
                onConfirm={handleConfirmRemoveVideo}
                isPending={isRemovingVideo}
                title='Remove Video from Playlist?'
                description={
                    <>
                        Remove{' '}
                        <span className='font-semibold'>
                            {removingVideo?.title}
                        </span>{' '}
                        from{' '}
                        <span className='font-semibold'>{playlist.name}</span>?
                    </>
                }
                confirmText='Remove'
            />
        </>
    )
}

export default Playlist