import { useParams } from "react-router"

const Playlist = () => {
    const { playlistId } = useParams();
    
    return (
        <div>
            Playlist {playlistId}
        </div>
    )
}

export default Playlist