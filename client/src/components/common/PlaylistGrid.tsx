import { useEffect, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { ListVideo, Plus } from 'lucide-react'
import { Commet } from 'react-loading-indicators'
import { useDeletePlaylist, useUserPlaylists } from '../../hooks/usePlaylists.ts'
import type { UserPlaylistSummary } from '../../types/types.ts'
import { Button, ConfirmationModal, PlaylistCard } from './index.ts'
import PlaylistFormModal from './PlaylistFormModal.tsx'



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
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useUserPlaylists(userId, { limit: 10 }, Boolean(userId) && enabled);

    const { ref: loadMoreRef, inView } = useInView({
        threshold: 0.1,
    });

    useEffect(() => {
        onLoadingChange?.(isLoading);
    }, [isLoading, onLoadingChange]);

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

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

                    {hasNextPage && (
                        <div
                            ref={loadMoreRef}
                            className='flex justify-center py-8'
                        >
                            {isFetchingNextPage && (
                                <Commet
                                    color={[
                                        '#6004a7',
                                        '#7d05d9',
                                        '#9717fa',
                                        '#ad49fb',
                                    ]}
                                    size='small'
                                />
                            )}
                        </div>
                    )}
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