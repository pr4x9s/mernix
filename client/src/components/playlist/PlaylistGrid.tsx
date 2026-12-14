import { useEffect, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { AlertCircle, ListVideo, Loader2, Plus, RefreshCw } from 'lucide-react'
import { useDeletePlaylist, useUserPlaylists } from '../../hooks/usePlaylists.ts'
import type { UserPlaylistSummary } from '../../types/types.ts'
import { Button, ConfirmationModal, PlaylistCard, PlaylistFormModal } from '../common/index.ts'



interface PlaylistGridProps {
    userId?: string;
    isOwner?: boolean;
    enabled?: boolean;
    onLoadingChange?: (isLoading: boolean) => void;
    showHeaderCreateButton?: boolean;
}


const PlaylistGrid = ({
    userId,
    isOwner = false,
    enabled = true,
    onLoadingChange,
    showHeaderCreateButton = false
}: PlaylistGridProps) => {

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingPlaylist, setEditingPlaylist] = useState<UserPlaylistSummary | null>(null);
    const [deletingPlaylist, setDeletingPlaylist] = useState<UserPlaylistSummary | null>(null);

    const { mutate: deletePlaylist, isPending: isDeleting } = useDeletePlaylist();

    const {
        data: playlistPages,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isFetchNextPageError
    } = useUserPlaylists(userId, { limit: 10 }, Boolean(userId) && enabled);

    const { ref: loadMoreRef, inView } = useInView({
        threshold: 0.1,
    });

    useEffect(() => {
        onLoadingChange?.(isLoading);
    }, [isLoading, onLoadingChange]);

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

    const handleConfirmDelete = () => {
        if (!deletingPlaylist?._id) return;

        deletePlaylist(deletingPlaylist._id, {
            onSuccess: () => {
                setDeletingPlaylist(null);
            },
        });
    };

    const playlists = playlistPages?.pages.flatMap((page) => page.data.docs) ?? [];

    return (
        <>
            {isOwner && !showHeaderCreateButton && (
                <div className='flex justify-end mb-5'>
                    <Button
                        as='button'
                        type='button'
                        variant='primary'
                        size='sm'
                        fullWidth={false}
                        onClick={() => setIsCreateOpen(true)}
                        title='Create new playlist'
                        aria-label='Create new playlist'
                    >
                        <Plus size={16} /> Create new playlist
                    </Button>
                </div>
            )}

            {isLoading ? (
                <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 animate-pulse'>
                    {[...Array(6)].map((_, idx) => (
                        <div
                            key={idx}
                            className='flex flex-col gap-3 p-3 rounded-3xl'
                        >
                            <div className='aspect-video w-full rounded-2xl bg-zinc-200 dark:bg-zinc-800' />
                            <div className='h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800' />
                            <div className='h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800' />
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <div className='flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl border border-red-500/20 bg-red-500/5'>
                    <AlertCircle size={40} strokeWidth={1.5} className='text-red-500 mb-3' />
                    <p className='text-sm font-semibold text-zinc-800 dark:text-zinc-200'>
                        {error?.response?.data.message || error?.message || 'Failed to load playlists.'}
                    </p>
                </div>
            ) : playlists.length === 0 ? (
                <div className='flex flex-col items-center justify-center py-16 text-zinc-400/80 dark:text-zinc-600'>
                    <ListVideo size={48} strokeWidth={1.5} className='mb-3' />
                    <p className='text-sm font-medium text-zinc-500 dark:text-zinc-400'>
                        No playlists created yet.
                    </p>
                </div>
            ) : (
                <>
                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {playlists.map((playlist) => (
                            <PlaylistCard
                                key={playlist._id}
                                playlist={playlist}
                                isOwner={isOwner}
                                onEdit={(item) => setEditingPlaylist(item)}
                                onDelete={(item) => setDeletingPlaylist(item)}
                            />
                        ))}
                    </div>

                    {isFetchNextPageError ? (
                        <div className='flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 mt-6 rounded-2xl border border-red-500/20 bg-red-500/5 text-xs text-red-600 dark:text-red-400'>
                            <span className='inline-flex items-center gap-2 font-medium'>
                                <AlertCircle size={15} className='shrink-0' />
                                Failed to load more playlists.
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
                            className='flex justify-center py-8'
                        >
                            {isFetchingNextPage && (
                                <Loader2
                                    size={20}
                                    className='animate-spin text-purple-600'
                                />
                            )}
                        </div>
                    ) : null}
                </>
            )}

            <PlaylistFormModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
            />

            <PlaylistFormModal
                isOpen={Boolean(editingPlaylist)}
                onClose={() => setEditingPlaylist(null)}
                playlist={editingPlaylist}
            />

            <ConfirmationModal
                isOpen={Boolean(deletingPlaylist)}
                onClose={() => setDeletingPlaylist(null)}
                onConfirm={handleConfirmDelete}
                isPending={isDeleting}
                title='Delete Playlist?'
                description={
                    <>
                        Are you sure you want to delete{' '}
                        <span className='font-semibold'>{deletingPlaylist?.name}</span>? This action cannot be undone.
                    </>
                }
                confirmText='Delete'
            />
        </>
    )
}

export default PlaylistGrid