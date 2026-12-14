import { useEffect, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { AlertCircle, Check, Loader2, Plus, RefreshCw, X } from 'lucide-react'
import { useAddVideoToPlaylist, useRemoveVideoToPlaylist, useUserPlaylists } from '../../hooks/usePlaylists.ts'
import { useAuthStore } from '../../store/authStore.ts'
import type { PlaylistIdStr, UserPlaylistSummary, VideoIdStr } from '../../types/types.ts'
import { Button, PlaylistFormModal } from '../common/index.ts'



interface PlaylistRowProps {
    playlist: UserPlaylistSummary;
    videoId: VideoIdStr;
    isOpen: boolean;
    isAnyPending: boolean;
    isRowPending: boolean;
    overrideChecked?: boolean;
    onToggle: (playlistId: PlaylistIdStr, currentlyChecked: boolean) => void;
}


const PlaylistCheckboxRow = ({ playlist, isAnyPending, isRowPending, overrideChecked, onToggle }: PlaylistRowProps) => {

    const serverContainsVideo = Boolean(playlist.containsVideo);

    const isChecked = overrideChecked !== undefined ? overrideChecked : serverContainsVideo;
    const isDisabled = isAnyPending || isRowPending;

    return (
        <label
            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                isDisabled
                    ? 'opacity-60 cursor-not-allowed'
                    : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/80 cursor-pointer'
                }`}
            title={playlist.name}
        >
            <div className='flex items-center gap-3 min-w-0'>
                <input
                    type='checkbox'
                    checked={isChecked}
                    disabled={isDisabled}
                    onChange={() => onToggle(playlist._id, isChecked)}
                    className='peer sr-only'
                />

                <span
                    aria-hidden='true'
                    title={isChecked ? `Remove this video from ${playlist.name}` : `Add this video in ${playlist.name}`}
                    className={`size-4.5 rounded flex items-center justify-center border transition-colors shrink-0 peer-focus-visible:ring-2 peer-focus-visible:ring-purple-500 ${
                        isChecked
                            ? 'bg-purple-600 border-purple-600 text-white'
                            : 'border-zinc-400 dark:border-zinc-600 bg-transparent'
                    }`}
                >
                    {isRowPending ? (
                        <Loader2
                            size={12}
                            className='animate-spin text-purple-500'
                        />
                    ) : (
                        isChecked && <Check size={12} strokeWidth={3} />
                    )}
                </span>

                <span className='text-sm font-medium text-zinc-800 dark:text-zinc-200 truncate'>
                    {playlist.name}
                </span>
            </div>

            <span className='text-xs text-zinc-400 shrink-0' title={`${playlist.videoCount}`}>
                {playlist.videoCount}
            </span>
        </label>
    );
};


interface SaveToPlaylistModalProps {
    isOpen: boolean;
    onClose: () => void;
    videoId: VideoIdStr | null;
}


const SaveToPlaylistModal = ({ isOpen, onClose, videoId }: SaveToPlaylistModalProps) => {

    const { user } = useAuthStore();
    
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [overrideMap, setOverrideMap] = useState<Record<PlaylistIdStr, boolean>>({});
    const [pendingPlaylistId, setPendingPlaylistId] = useState<PlaylistIdStr | null>(null);

    const {
        data: playlistPages,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError
    } = useUserPlaylists(
        user?._id,
        { limit: 10, videoId: videoId ?? undefined },
        isOpen && Boolean(user?._id) && Boolean(videoId),
    );

    const { mutate: addVideo } = useAddVideoToPlaylist();
    const { mutate: removeVideo } = useRemoveVideoToPlaylist();

    const { ref: loadMoreRef, inView } = useInView({ threshold: 0.1 });

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

    useEffect(() => {
        if (isOpen) {
            setOverrideMap({});
        }
    }, [isOpen, videoId]);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen || !videoId) return null;

    const playlists = playlistPages?.pages.flatMap((page) => page.data.docs) ?? [];

    const handleTogglePlaylist = (
        playlistId: PlaylistIdStr,
        currentlyChecked: boolean,
    ) => {
        if (pendingPlaylistId) return;

        setPendingPlaylistId(playlistId);

        if (currentlyChecked) {
            removeVideo(
                {
                    playlistId,
                    videoId
                },
                {
                    onSuccess: () => {
                        setOverrideMap((prev) => ({
                            ...prev,
                            [playlistId]: false,
                        }));
                    },
                    onSettled: () => setPendingPlaylistId(null),
                },
            );
        }
        else {
            addVideo(
                {
                    playlistId,
                    videoId
                },
                {
                    onSuccess: () => {
                        setOverrideMap((prev) => ({
                            ...prev,
                            [playlistId]: true,
                        }));
                    },
                    onSettled: () => setPendingPlaylistId(null),
                },
            );
        }
    };

    const handleCreatedPlaylist = (newPlaylistId: PlaylistIdStr) => {
        setPendingPlaylistId(newPlaylistId);
        addVideo(
            {
                playlistId: newPlaylistId,
                videoId
            },
            {
                onSuccess: () => {
                    setOverrideMap((prev) => ({
                        ...prev,
                        [newPlaylistId]: true,
                    }));
                },
                onSettled: () => setPendingPlaylistId(null),
            },
        );
    };

    return (
        <>
            <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
                <div
                    onClick={!pendingPlaylistId ? onClose : undefined}
                    className='fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300'
                />

                <div
                    className='relative w-full max-w-sm max-h-[85dvh] flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden'
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className='flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0'>
                        <h3 className='text-base font-bold text-zinc-900 dark:text-zinc-100'>
                            Save video to...
                        </h3>

                        <button
                            type='button'
                            onClick={onClose}
                            disabled={Boolean(pendingPlaylistId)}
                            className='p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-all disabled:opacity-50 cursor-pointer active:scale-[0.90] group'
                            title='Close'
                        >
                            <X
                                size={18}
                                className='group-hover:rotate-90 origin-center transition ease-in duration-300'
                            />
                        </button>
                    </div>

                    <div className='px-3 py-2 overflow-y-auto flex-1 space-y-1 scrollbar-thumb-purple-600/20 dark:scrollbar-thumb-purple-400/20 scrollbar-thin'>
                        {isLoading ? (
                            <div className='space-y-2 p-2 animate-pulse'>
                                {[...Array(4)].map((_, idx) => (
                                    <div
                                        key={idx}
                                        className='h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800'
                                    />
                                ))}
                            </div>
                        ) : isError ? (
                            <div className='flex flex-col items-center justify-center py-8 px-4 text-center'>
                                <AlertCircle size={24} className='text-red-500 mb-2' />
                                <p className='text-xs font-medium text-red-600 dark:text-red-400'>
                                    {error?.response?.data?.message || error?.message || 'Failed to load playlists.'}
                                </p>
                            </div>
                        ) : playlists.length === 0 ? (
                            <p className='text-xs text-zinc-500 dark:text-zinc-400 text-center py-8 px-4'>
                                No playlists yet. Create one below to save this video.
                            </p>
                        ) : (
                            <>
                                {playlists.map((playlist) => (
                                    <PlaylistCheckboxRow
                                        key={playlist._id}
                                        playlist={playlist}
                                        videoId={videoId}
                                        isOpen={isOpen}
                                        isAnyPending={Boolean(pendingPlaylistId)}
                                        isRowPending={pendingPlaylistId === playlist._id}
                                        overrideChecked={overrideMap[playlist._id]}
                                        onToggle={handleTogglePlaylist}
                                    />
                                ))}

                                {isFetchNextPageError ? (
                                    <div className='flex items-center justify-between gap-2 px-3 py-2 mt-1 rounded-xl border border-red-500/20 bg-red-500/5 text-xs text-red-600 dark:text-red-400'>
                                        <span className='inline-flex items-center gap-1.5 font-medium truncate'>
                                            <AlertCircle size={13} className='shrink-0' />
                                            Failed to load more.
                                        </span>
                                        <button
                                            type='button'
                                            onClick={() => (fetchNextPage as () => void)()}
                                            className='inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 font-semibold shrink-0 transition-colors cursor-pointer'
                                        >
                                            <RefreshCw size={12} />
                                            Retry
                                        </button>
                                    </div>
                                ) : hasNextPage ? (
                                    <div
                                        ref={loadMoreRef}
                                        className='py-2 flex justify-center'
                                    >
                                        {isFetchingNextPage && (
                                            <Loader2
                                                size={16}
                                                className='animate-spin text-purple-600'
                                            />
                                        )}
                                    </div>
                                ) : null}
                            </>
                        )}
                    </div>

                    <div className='p-3 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0'>
                        <Button
                            as='button'
                            type='button'
                            variant='primary'
                            size='sm'
                            fullWidth={true}
                            disabled={Boolean(pendingPlaylistId)}
                            onClick={() => setIsCreateOpen(true)}
                            title='Create new playlist'
                            aria-label='Create new playlist'
                        >
                            <Plus size={16} /> Create new playlist
                        </Button>
                    </div>
                </div>
            </div>

            <PlaylistFormModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onCreated={handleCreatedPlaylist}
            />
        </>
    )
}

export default SaveToPlaylistModal