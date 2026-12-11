import { useAuthStore } from '../../store/authStore.ts'
import { Button, PlaylistFormModal, PlaylistGrid } from '../../components/common/index.ts'
import { useState } from 'react'
import { Plus } from 'lucide-react'


const Playlists = () => {
    const { user } = useAuthStore();

    const [isLoading, setIsLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    // SKELETON PLACEHOLDER
    if (isLoading && !user?._id) {
        return (
            <section className='w-full max-w-6xl mx-auto px-3 sm:px-4 md:px-8 py-6 md:py-10 animate-pulse'>
                {/*<div className='h-9 w-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg mb-8' />*/}
                <div className='h-9 w-56 bg-zinc-200 dark:bg-zinc-800 rounded-lg mb-8' />
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className='flex flex-col gap-3 p-3 rounded-3xl border border-zinc-100 dark:border-zinc-800/40'
                        >
                            <div className='aspect-video w-full rounded-2xl bg-zinc-200 dark:bg-zinc-800' />
                            <div className='h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800' />
                            <div className='h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800' />
                        </div>
                    ))}
                </div>
            </section>
        )
    }
    
    return (
        <>
            <title>Playlists | Mernix</title>
            
            <section className='w-full max-w-6xl mx-auto px-3 sm:px-4 md:px-8 py-6 md:py-10 text-zinc-900 dark:text-zinc-100 overflow-x-clip'>
                <div className='flex items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4 sm:pb-5 mb-6 sm:mb-8'>
                    <h1 className='text-xl sm:text-2xl md:text-3xl font-bold text-zinc-900 dark:text-zinc-50'>Playlists</h1>

                    {user?._id && (
                        <Button
                            as='button'
                            type='button'
                            variant='primary'
                            size='sm'
                            fullWidth={false}
                            onClick={() => setIsCreateOpen(true)}
                            title='New Playlist'
                            aria-label='New Playlist'
                        >
                            <Plus size={16} /> New Playlist
                        </Button>
                    )}
                </div>

                {isLoading && (
                    <div className='mb-6 animate-pulse'>
                        <div className='h-4 w-40 bg-zinc-200 dark:bg-zinc-800 rounded mb-4' />
                    </div>
                )}

                <PlaylistGrid
                    userId={user?._id}
                    isOwner={Boolean(user?._id)}
                    enabled={Boolean(user?._id)}
                    onLoadingChange={setIsLoading}
                    showHeaderCreateButton={true}
                />

                <PlaylistFormModal
                    isOpen={isCreateOpen}
                    onClose={() => setIsCreateOpen(false)}
                />
            </section>
        </>
    )
}

export default Playlists