import { useEffect } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, Loader2 } from 'lucide-react'
import { playlistFormSchema, type PlaylistFormData } from '../../validators/playlist.validator.ts'
import { useCreatePlaylist, useUpdatePlaylist } from '../../hooks/usePlaylists.ts'
import type { PlaylistIdStr } from '../../types/types.ts'
import { Button, Input, Textarea } from '../../components/common/index.ts'


export interface EditablePlaylist {
    _id: PlaylistIdStr;
    name: string;
    description: string;
}

interface PlaylistFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    cancelText?: string;
    playlist?: EditablePlaylist | null;
    onCreated?: (playlistId: PlaylistIdStr) => void;
}


const PlaylistFormModal = ({
    isOpen,
    onClose,
    cancelText = 'Cancel',
    playlist = null,
    onCreated,
}: PlaylistFormModalProps) => {
    const isEditing = Boolean(playlist?._id);

    const { mutate: createPlaylist, isPending: isCreating } = useCreatePlaylist();
    const { mutate: updatePlaylist, isPending: isUpdating } = useUpdatePlaylist();

    const isPending = isCreating || isUpdating;

    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors, isDirty },
    } = useForm<PlaylistFormData>({
        resolver: zodResolver(playlistFormSchema),
        mode: 'onTouched',
        defaultValues: {
            name: '',
            description: '',
        },
    });

    const descriptionValue = watch('description') || '';

    useEffect(() => {
        if (!isOpen) return;

        if (playlist) {
            reset({
                name: playlist.name || '',
                description: playlist.description || '',
            });
        } else {
            reset({
                name: '',
                description: '',
            });
        }
    }, [isOpen, playlist, reset]);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const onSubmit: SubmitHandler<PlaylistFormData> = (data) => {
        if (isEditing && playlist?._id) {
            updatePlaylist(
                {
                    playlistId: playlist._id,
                    payload: data,
                },
                {
                    onSuccess: () => {
                        onClose();
                    },
                },
            );
            return;
        }

        createPlaylist(data, {
            onSuccess: (response) => {
                onClose();
                if (response.data?._id && onCreated) {
                    onCreated(response.data._id);
                }
            },
        });
    };

    if (!isOpen) return null;

    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            {/* backdrop overlay */}
            <div
                onClick={!isPending ? onClose : undefined}
                className='fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300'
            />

            {/* modal card */}
            <div
                className='relative w-full max-w-xl max-h-[90dvh] flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden scrollbar-thumb-purple-600/20 dark:scrollbar-thumb-purple-400/20 scrollbar-thin'
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className='flex items-center justify-between px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 shrink-0'>
                    <div>
                        <h3 className='text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-none'>
                            {isEditing ? 'Edit Playlist' : 'Create New Playlist'}
                        </h3>
                        <p className='text-xs text-zinc-500 dark:text-zinc-400 mt-1.5'>
                            {isEditing
                                ? 'Update your playlist title and description.'
                                : 'Group published or staged videos into a curated playlist.'}
                        </p>
                    </div>

                    <button
                        type='button'
                        onClick={onClose}
                        disabled={isPending}
                        className='absolute top-2 right-2 p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-all disabled:opacity-50 cursor-pointer active:scale-[0.90] group'
                        title='Close'
                    >
                        <X size={18} className='group-hover:rotate-90 origin-center transition ease-in duration-300' />
                    </button>
                </div>

                {/* Form Wrap */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className='flex flex-col flex-1 overflow-hidden min-h-0'
                >
                    <div className='p-6 space-y-6 overflow-y-auto flex-1'>
                        <Input
                            label='Playlist Name'
                            type='text'
                            placeholder='Enter a playlist title (3–150 characters)'
                            title='Playlist Name'
                            error={errors.name?.message}
                            isOptionalField={false}
                            disabled={isPending}
                            {...register('name')}
                        />

                        <Textarea
                            label='Description'
                            rows={4}
                            placeholder='Describe what this playlist is about (5–2000 characters)'
                            textLength={descriptionValue.length}
                            maxLength={2000}
                            disabled={isPending}
                            error={errors.description?.message}
                            isOptionalField={false}
                            className='scrollbar-thumb-purple-600/20 dark:scrollbar-thumb-purple-400/20 scrollbar-thin'
                            {...register('description')}
                        />
                    </div>

                    {/* Sticky Modal Footer */}
                    <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0'>
                        <Button
                            type='button'
                            onClick={onClose}
                            disabled={isPending}
                            className='bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/60 text-zinc-900 dark:text-white shadow-none'
                            title={cancelText}
                            fullWidth={false}
                        >
                            {cancelText}
                        </Button>

                        <Button
                            type='submit'
                            disabled={(isEditing && !isDirty) || isPending}
                            title={
                                isPending
                                    ? isEditing
                                        ? 'Saving Changes...'
                                        : 'Creating Playlist...'
                                    : isEditing && !isDirty
                                        ? 'No Changes to Save'
                                        : isEditing
                                            ? 'Save Changes'
                                            : 'Create Playlist'
                            }
                            fullWidth={false}
                        >
                            {isPending ? (
                                <>
                                    <Loader2 size={16} className='animate-spin' />
                                    <span>{isEditing ? 'Saving Changes...' : 'Creating...'}</span>
                                </>
                            ) : isEditing && !isDirty ? (
                                'No Changes to Save'
                            ) : isEditing ? (
                                'Save Changes'
                            ) : (
                                'Create Playlist'
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default PlaylistFormModal