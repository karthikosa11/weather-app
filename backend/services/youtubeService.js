const axios = require('axios');
const youtubeApiKey = process.env.YOUTUBE_API_KEY;

async function searchVideos(locationName) {
  if (!youtubeApiKey) return null;
  try {
    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: { part: 'snippet', q: locationName + ' travel weather', type: 'video', maxResults: 6, key: youtubeApiKey }
    });
    const videoItems = response.data.items || [];
    return videoItems.map(videoItem => ({
      title: videoItem.snippet.title,
      channelTitle: videoItem.snippet.channelTitle,
      thumbnailUrl: videoItem.snippet.thumbnails.medium.url,
      videoUrl: 'https://www.youtube.com/watch?v=' + videoItem.id.videoId
    }));
  } catch (error) {
    console.error('YouTube error:', error.message);
    return null;
  }
}

module.exports = { searchVideos };
