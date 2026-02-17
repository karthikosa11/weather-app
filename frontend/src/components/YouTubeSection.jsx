import './YouTubeSection.css'

function YouTubeSection({ videos }) {
  if (!videos || videos.length === 0) return null

  return (
    <div className="youtube-section">
      <h3>Travel Videos</h3>
      <div className="youtube-grid">
        {videos.slice(0, 6).map((video, idx) => (
          <a
            key={idx}
            href={video.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="youtube-card"
          >
            <div className="youtube-thumbnail">
              <img src={video.thumbnailUrl} alt={video.title} />
            </div>
            <div className="youtube-info">
              <div className="youtube-title">{video.title}</div>
              <div className="youtube-channel">{video.channelTitle}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

export default YouTubeSection
