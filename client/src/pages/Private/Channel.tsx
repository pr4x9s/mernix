import { useChannelProfile } from '../../hooks/useChannelProfile.ts'
import { Commet } from 'react-loading-indicators'
import { Grid, ListVideo, User as UserIcon, Edit, UserPlus, Calendar, BellRing, Play, MoreVertical, Bookmark } from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import { Link, useSearchParams } from 'react-router'
import type { TabItems, VideoIdStr } from '../../types/types.ts'
import { Button, ConfirmationModal, PlaylistGrid, SaveToPlaylistModal } from '../../components/common/index.ts'
import { useToggleSubscription } from '../../hooks/useSubscription.ts'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useGetVideos } from '../../hooks/useGetVideos.ts'
import { useInView } from 'react-intersection-observer'
import { useAuthStore } from '../../store/authStore.ts'



const Channel = () => {

    const { isAuthenticated, setLoginModalOpen } = useAuthStore();
    const { channel, isLoading, isError, isOwner, username, error } = useChannelProfile();

    const { mutate: toggleSubscription, isPending: isToggling } = useToggleSubscription();

    const { data: videoPages, isLoading: isVideosLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetVideos(
        { userId: channel?._id, limit: 10 },
        Boolean(channel?._id),
    );

    const { ref: loadMoreRef, inView } = useInView({
        threshold: 0.1,
    });

    const [searchParams, setSearchParams] = useSearchParams();
    const [isUnsubscribeModalOpen, setIsUnsubscribeModalOpen] = useState(false);
    const [openVideoMenuId, setOpenVideoMenuId] = useState<VideoIdStr | null>(null);
    const [savingVideoId, setSavingVideoId] = useState<VideoIdStr | null>(null);

    const activeMenuRef = useRef<HTMLDivElement | null>(null);

    type Tabs = 'videos' | 'playlists' | 'about';

    const tabItems: TabItems<Tabs> = [
        {
            id: 'videos',
            name: 'Videos',
            icon: Grid,
        },
        {
            id: 'playlists',
            name: 'Playlists',
            icon: ListVideo,
        },
        {
            id: 'about',
            name: 'About',
            icon: UserIcon,
        },
    ];

    const validTabs: Tabs[] = ['videos', 'playlists', 'about'];
    const tabParam = searchParams.get('tab') as Tabs;
    const activeTab = validTabs.includes(tabParam) ? tabParam : 'videos';

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    useEffect(() => {
        if (!openVideoMenuId) return;

        const handleOutsideClick = (event: globalThis.MouseEvent) => {
            if (activeMenuRef.current && !activeMenuRef.current.contains(event.target as Node)) {
                setOpenVideoMenuId(null);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [openVideoMenuId]);

    const handleToggleSubscription = () => {
        if (!channel?._id) return;
        toggleSubscription({
            channelId: channel._id,
            channelUsername: channel.username
        });
    };

    const handleConfirmUnsubscribe = () => {
        if (!channel?._id) return;
        toggleSubscription(
            {
                channelId: channel._id,
                channelUsername: channel.username
            },
            {
                onSuccess: () => {
                    setIsUnsubscribeModalOpen(false);
                }
            }
        );
    };

    const handleToggleVideoMenu = (e: MouseEvent<HTMLButtonElement>, videoId: VideoIdStr) => {
        e.preventDefault();
        e.stopPropagation();
        setOpenVideoMenuId((prev) => (prev === videoId ? null : videoId));
    };

    const handleOpenSaveToPlaylist = (e: MouseEvent<HTMLButtonElement>, videoId: VideoIdStr) => {
        e.preventDefault();
        e.stopPropagation();
        setOpenVideoMenuId(null);

        if (!isAuthenticated) {
            setLoginModalOpen(true);
            return;
        }

        setSavingVideoId(videoId);
    };

    if (isLoading) {
        return (
            <div className='flex items-center justify-center min-h-[70vh]'>
                <title>Loading... | Mernix</title>
                <Commet color={['#6004a7', '#7d05d9', '#9717fa', '#ad49fb']} />
            </div>
        );
    }

    if (isError || !channel) {
        return (
            <div className='flex flex-col items-center justify-center min-h-[70vh] text-center px-4'>
                <title>Channel Not Found | Mernix</title>
                <div className='bg-zinc-100 dark:bg-zinc-900 p-4 rounded-full mb-4 text-zinc-400'>
                    <UserIcon size={48} />
                </div>
                <h2 className='text-xl font-bold text-zinc-900 dark:text-zinc-100'>
                    {error?.message || 'Error'}
                </h2>
                <p className='text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm'>
                    The channel{' '}
                    <span className='text-purple-600 font-semibold'>
                        {username}
                    </span>{' '}
                    does not exist or has been removed.
                </p>
            </div>
        );
    }

    const videos = videoPages?.pages.flatMap((page) => page.docs) ?? [];
    const totalVideos = videoPages?.pages[0]?.totalDocs ?? 0;

    const handleTabChange = (tabName: Tabs) => {
        setSearchParams({ tab: tabName });
    };

    return (
        <>
            <title>{`${channel.firstName} ${channel.lastName} (${channel.username}) | Mernix`}</title>

            <section className='w-full text-zinc-900 dark:text-zinc-100 animate-in fade-in duration-300'>
                {/* coverImage banner container */}
                <div className='w-full aspect-6/1 bg-zinc-200 dark:bg-zinc-800 relative overflow-hidden group border-b rounded-sm border-zinc-200 dark:border-zinc-800/50'>
                    {channel.coverImage ? (
                        <img
                            src={channel.coverImage}
                            alt={`${channel.firstName}'s banner`}
                            title={`${channel.firstName}'s banner`}
                            className='size-full object-cover'
                        />
                    ) : (
                        <div className='size-full bg-linear-to-r from-purple-900/20 via-zinc-900 to-zinc-900' />
                    )}
                </div>

                {/* channel metadata header */}
                <div className='max-w-7xl mx-auto px-4 md:px-8 mt-6 flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-zinc-200 dark:border-zinc-800/80'>
                    <div className='flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5 md:gap-6'>
                        {/* channel avatar slot */}
                        <div className='size-30 md:size-44 rounded-full overflow-hidden border-4 border-purple-600/20 bg-zinc-100 dark:bg-zinc-900 shrink-0 shadow-xl'>
                            {channel.avatar ? (
                                <img
                                    src={channel.avatar}
                                    alt={`${channel.firstName}'s avatar`}
                                    title={`${channel.firstName}'s avatar`}
                                    className='size-full object-cover'
                                />
                            ) : (
                                <div className='size-full flex items-center justify-center text-zinc-400 bg-zinc-200 dark:bg-zinc-800'>
                                    <UserIcon size={40} />
                                </div>
                            )}
                        </div>

                        <div className='flex flex-col justify-center pt-1'>
                            <h1
                                onClick={() => handleTabChange('about')}
                                className='text-2xl md:text-3xl font-extrabold tracking-tight hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-50 cursor-pointer rounded-xl px-2 py-1.5'
                                title={`${channel.firstName} ${channel.lastName}`}
                                role='button'
                            >
                                {channel.firstName} {channel.lastName}
                            </h1>
                            <span
                                className='text-zinc-500 dark:text-zinc-400 font-medium text-sm mt-0.5 block px-2'
                                title={channel.username}
                            >
                                @{channel.username}
                            </span>

                            {/* aggregation counts */}
                            <div className='flex items-center gap-2 mt-3 px-2 text-xs md:text-sm text-zinc-500 dark:text-zinc-400 font-medium'>
                                <span title={`${channel.subscribersCount} ${channel.subscribersCount === 1 ? 'subscriber' : 'subscribers'}`}>
                                    {channel.subscribersCount}{' '}
                                    {channel.subscribersCount === 1 ? 'subscriber' : 'subscribers'}
                                </span>
                                &bull;
                                {isOwner ? (
                                    <Link
                                        to='/subscriptions'
                                        title={`${channel.channelsSubscribedToCount} ${channel.channelsSubscribedToCount === 1 ? 'subscription' : 'subscriptions'}`}
                                        className='hover:underline text-zinc-500 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors'
                                    >
                                        {channel.channelsSubscribedToCount}{' '}
                                        {channel.channelsSubscribedToCount === 1 ? 'subscription' : 'subscriptions'}
                                    </Link>
                                ) : (
                                    <span
                                        title={`${channel.channelsSubscribedToCount} subscriptions`}
                                    >
                                        {channel.channelsSubscribedToCount}{' '}
                                        subscriptions
                                    </span>
                                )}
                                &bull;
                                <button
                                    type='button'
                                    onClick={() => handleTabChange('videos')}
                                    title={`${totalVideos} videos`}
                                    className='hover:underline hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer'
                                >
                                    {totalVideos}{' '}
                                    {totalVideos === 1 ? 'video' : 'videos'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* action controller btn */}
                    <div className='flex justify-center md:pt-4'>
                        {isOwner ? (
                            <Button
                                as='link'
                                to='/settings?tab=account'
                                variant='secondary'
                                size='sm'
                                fullWidth={false}
                                title='Customize Channel'
                                aria-label='Customize Channel'
                            >
                                <Edit size={16} /> Customize Channel
                            </Button>
                        ) : (
                            <Button
                                as='button'
                                type='button'
                                variant={channel.isSubscribed ? 'secondary' : 'primary'}
                                size='sm'
                                disabled={isToggling || !channel._id}
                                onClick={() => {
                                    if (channel.isSubscribed) {
                                        setIsUnsubscribeModalOpen(true);
                                    }
                                    else {
                                        handleToggleSubscription();
                                    }
                                }}
                                fullWidth={false}
                                title={channel.isSubscribed ? 'Unsubscribe' : 'Subscribe'}
                                aria-label={channel.isSubscribed ? 'Unsubscribe' : 'Subscribe'}
                            >
                                {channel.isSubscribed ? (
                                    <span className='flex items-center justify-center gap-x-2'>
                                        <BellRing size={14} />
                                        Unsubscribe
                                    </span>
                                ) : (
                                    <span className='flex items-center justify-center gap-x-2'>
                                        <UserPlus size={16} />
                                        Subscribe
                                    </span>
                                )}
                            </Button>
                        )}
                    </div>
                </div>

                {/* sub-navigation filter tabs layout */}
                <div className='max-w-7xl mx-auto px-4 md:px-8 border-b border-zinc-200 dark:border-zinc-800/30 bg-zinc-50/50 dark:bg-zinc-950/20 backdrop-blur-sm sticky top-0 z-10'>
                    <div className='flex gap-6 md:gap-8 overflow-x-auto scrollbar-none'>
                        {tabItems.map((tab) => {
                            const isSelected = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => handleTabChange(tab.id)}
                                    className={`py-3.5 px-1 text-xs md:text-sm font-semibold tracking-wide flex items-center gap-2 relative transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                                        isSelected
                                            ? 'text-purple-600 dark:text-purple-400'
                                            : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                                    }`}
                                    title={tab.name}
                                    role='radio'
                                >
                                    <tab.icon size={15} />
                                    <span>{tab.name}</span>

                                    {isSelected && (
                                        <div className='absolute bottom-0 left-0 w-full h-0.75 bg-purple-600 dark:bg-purple-400 rounded-t-full transition-all duration-300' />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* inner tab grid body */}
                <div className='max-w-7xl mx-auto px-4 md:px-8 py-8'>
                    {activeTab === 'videos' && (
                        <>
                            {isVideosLoading ? (
                                <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 animate-pulse'>
                                    {[...Array(6)].map((_, idx) => (
                                        <div key={idx} className='space-y-3'>
                                            <div className='aspect-video rounded-xl bg-zinc-200 dark:bg-zinc-800' />
                                            <div className='h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800' />
                                            <div className='h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800' />
                                        </div>
                                    ))}
                                </div>
                            ) : videos.length === 0 ? (
                                <div className='flex flex-col items-center justify-center py-16 text-zinc-400/80 dark:text-zinc-600'>
                                    <Grid
                                        size={48}
                                        strokeWidth={1.5}
                                        className='mb-3'
                                    />
                                    <p className='text-sm font-medium text-zinc-500 dark:text-zinc-400'>
                                        This channel hasn't uploaded any videos yet.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'>
                                        {videos.map((video) => {
                                            const isThisMenuOpen = openVideoMenuId === video._id;

                                            return (
                                                <Link
                                                    key={video._id}
                                                    to={`/watch/${video._id}`}
                                                    className='group flex flex-col gap-2.5 hover:bg-purple-600/10 dark:hover:bg-purple-600/10 duration-300 ease-out transition-colors rounded-3xl p-3 relative'
                                                    title={video.title}
                                                >
                                                    <div className='aspect-video w-full rounded-xl overflow-hidden bg-zinc-200 dark:bg-zinc-800 relative'>
                                                        {video.thumbnail ? (
                                                            <img
                                                                src={video.thumbnail}
                                                                alt={video.title}
                                                                className='size-full object-cover group-hover:scale-105 transition-transform duration-300'
                                                            />
                                                        ) : (
                                                            <div className='size-full flex items-center justify-center text-zinc-400'>
                                                                <Play size={32} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Metadata + right-aligned 3-dot button */}
                                                    <div className='flex items-start justify-between gap-2 w-full min-w-0'>
                                                        <div className='flex flex-col min-w-0 flex-1'>
                                                            <h3 className='text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2'>
                                                                {video.title}
                                                            </h3>
                                                            <div className='flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-1'>
                                                                <span title={`${video.views} ${video.views === 1 ? 'view' : 'views'}`}>
                                                                    {video.views}{' '}
                                                                    {video.views === 1 ? 'view' : 'views'}
                                                                </span>
                                                                <span className='size-1 bg-zinc-400 dark:bg-zinc-600 rounded-full' />
                                                                <span title={format(video.createdAt, "EEE, MMM dd, yyyy, HH:mm:ss O")}>
                                                                    {formatDistanceToNow(new Date(video.createdAt), {
                                                                        addSuffix: true,
                                                                        includeSeconds: true,
                                                                    })}
                                                                </span>
                                                            </div>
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
                                                                        <Bookmark size={14} />
                                                                        <span>Save to playlist</span>
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </Link>
                                            );
                                        })}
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
                        </>
                    )}

                    {activeTab === 'playlists' && (
                        <PlaylistGrid
                            userId={channel._id}
                            isOwner={isOwner}
                            enabled={activeTab === 'playlists' && Boolean(channel._id)}
                        />
                    )}

                    {activeTab === 'about' && (
                        <div className='max-w-3xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/40 p-6 rounded-2xl shadow-sm'>
                            <h3 className='text-base font-bold text-zinc-800 dark:text-zinc-200 mb-4'>
                                About Channel
                            </h3>

                            <div className='flex flex-col gap-4 text-sm text-zinc-600 dark:text-zinc-400 font-medium'>
                                <div className='flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800/50 pb-3'>
                                    <Calendar
                                        size={18}
                                        className='text-purple-600 dark:text-purple-400'
                                    />
                                    <div>
                                        <span className='text-zinc-400 block text-xs font-semibold uppercase tracking-wider mb-0.5'>
                                            Joined Platform
                                        </span>
                                        <span
                                            className='text-xs'
                                            title={format(channel.createdAt, "EEE, MMM dd, yyyy, HH:mm:ss O")}
                                        >
                                            {channel.createdAt ?
                                                format(channel.createdAt, "EEE, MMM dd, yyyy, HH:mm:ss O")
                                                : 'Recently'
                                            }{' '}
                                            (
                                                {formatDistanceToNow(new Date(channel.createdAt), {
                                                    addSuffix: true
                                                })}
                                            )
                                        </span>
                                    </div>
                                </div>

                                <div className='flex items-center gap-3 pt-1'>
                                    <UserIcon
                                        size={18}
                                        className='text-purple-600 dark:text-purple-400'
                                    />
                                    <div>
                                        <span className='text-zinc-400 block text-xs font-semibold uppercase tracking-wider mb-0.5'>
                                            Channel Name
                                        </span>
                                        <span
                                            className='text-xs'
                                            title={`${channel.firstName} ${channel.lastName} (@${channel.username})`}
                                        >
                                            {channel.firstName}{' '}{channel.lastName} (@{channel.username})
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <SaveToPlaylistModal
                isOpen={Boolean(savingVideoId)}
                onClose={() => setSavingVideoId(null)}
                videoId={savingVideoId}
            />

            <ConfirmationModal
                isOpen={isUnsubscribeModalOpen}
                onClose={() => setIsUnsubscribeModalOpen(false)}
                onConfirm={handleConfirmUnsubscribe}
                isPending={isToggling}
                title='Confirm Unsubscribe?'
                description={
                    <>
                        Are you sure you want to unsubscribe from{' '}
                        <span className='font-semibold'>
                            {channel.firstName} {channel.lastName}
                        </span>
                    </>
                }
                confirmText='Unsubscribe'
            />
        </>
    )
}

export default Channel