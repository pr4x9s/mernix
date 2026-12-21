import { Link } from 'react-router'
import { ListVideo, Pencil, Play, Trash } from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import type { UserPlaylistSummary } from '../../types/types.ts'
import { VideoActionsMenu } from '../common/index.ts'



interface PlaylistCardProps {
    playlist: UserPlaylistSummary;
    isOwner?: boolean;
    onEdit?: (playlist: UserPlaylistSummary) => void;
    onDelete?: (playlist: UserPlaylistSummary) => void;
}


const PlaylistCard = ({
    playlist,
    isOwner = false,
    onEdit = () => {},
    onDelete = () => {}
}: PlaylistCardProps) => {

    const formattedUpdated = formatDistanceToNow(new Date(playlist.updatedAt), {
        addSuffix: true,
        includeSeconds: true,
    });

    const hasVideos = playlist.videoCount > 0;

    return (
        <div
            className='relative flex flex-col gap-3 cursor-pointer group hover:bg-purple-600/10 dark:hover:bg-purple-600/10 duration-300 ease-out transition-colors rounded-3xl p-3'
            title={playlist.name}
        >
            <Link
                to={`/playlist/${playlist._id}`}
                className='absolute inset-0 z-10 rounded-3xl cursor-pointer'
                aria-label={playlist.name}
            />

            <div className='flex flex-col w-full pt-2.5'>
                {/* 1st stack */}
                {hasVideos && (
                    <div
                        aria-hidden='true'
                        className='mx-4 h-1.5 rounded-t-2xl bg-zinc-300 dark:bg-zinc-700/90 transition-transform duration-300 ease-out group-hover:-translate-y-0.5'
                    />
                )}

                {/* 2nd stack */}
                {hasVideos && (
                    <div
                        aria-hidden='true'
                        className='mx-3 h-1.5 rounded-t-2xl bg-zinc-200 dark:bg-zinc-800 border-t border-black/10 dark:border-white/10 transition-transform duration-300 ease-out group-hover:-translate-y-0.5'
                    />
                )}

                {/* Main thumbnail card */}
                <div className='aspect-video w-full rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 relative shadow-xs'>
                    {playlist.thumbnailVideo ? (
                        <img
                            src={playlist.thumbnailVideo}
                            alt={playlist.name}
                            className='size-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out'
                            loading='lazy'
                        />
                    ) : (
                        <div className='size-full flex items-center justify-center text-zinc-400'>
                            <Play size={32} />
                        </div>
                    )}

                    {/* Video count badge */}
                    <span className='absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-0.5 rounded font-medium flex items-center gap-1'>
                        <ListVideo size={13} />
                        <span>
                            {playlist.videoCount}{' '}
                            {playlist.videoCount === 1 ? 'video' : 'videos'}
                        </span>
                    </span>
                </div>
            </div>

            {/* Metadata row + 3 dot owner menu */}
            <div className='relative z-20 flex items-start justify-between gap-2 w-full min-w-0'>
                <div className='flex flex-col min-w-0 flex-1'>
                    <h3 className='text-sm font-semibold line-clamp-2 text-zinc-900 dark:text-zinc-100 leading-tight mb-1'>
                        {playlist.name}
                    </h3>

                    <p className='text-xs text-zinc-500 dark:text-zinc-400'>
                        Playlist &bull;{' '}
                        <span
                            title={`Updated ${format(playlist.updatedAt, 'EEE, MMM dd, yyyy, HH:mm:ss O')}`}
                        >
                            Updated {formattedUpdated}
                        </span>
                    </p>

                    {playlist.description && (
                        <p
                            className='text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5'
                            title={playlist.description}
                        >
                            {playlist.description}
                        </p>
                    )}
                </div>

                {isOwner && (
                    <VideoActionsMenu
                        placement='top'
                        className='z-30'
                        items={[
                            {
                                label: 'Edit',
                                icon: <Pencil size={14} />,
                                onClick: () => onEdit(playlist),
                            },
                            {
                                label: 'Delete',
                                icon: <Trash size={14} />,
                                variant: 'danger',
                                onClick: () => onDelete(playlist),
                            },
                        ]}
                    />
                )}
            </div>
        </div>
    )
}

export default PlaylistCard