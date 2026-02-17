const mongoose = require('mongoose');

const weatherQuerySchema = new mongoose.Schema({
  inputLocationText: {
    type: String,
    required: true
  },
  inputType: {
    type: String,
    enum: ['text', 'zip', 'coords'],
    default: 'text'
  },
  resolvedLocation: {
    name: String,
    country: String,
    state: String,
    lat: Number,
    lon: Number
  },
  dateRange: {
    startDate: Date,
    endDate: Date
  },
  weatherSnapshot: {
    current: {
      temp: Number,
      feelsLike: Number,
      humidity: Number,
      windSpeed: Number,
      condition: String,
      icon: String,
      description: String
    },
    forecastDaily: [{
      date: Date,
      minTemp: Number,
      maxTemp: Number,
      icon: String,
      description: String
    }],
    rangeSummary: {
      startDate: Date,
      endDate: Date,
      minTemp: Number,
      maxTemp: Number,
      avgTemp: Number,
      notes: String
    }
  },
  extra: {
    youtubeVideos: [{
      title: String,
      channelTitle: String,
      thumbnailUrl: String,
      videoUrl: String
    }]
  },
  notes: String
}, {
  timestamps: true
});

module.exports = mongoose.model('WeatherQuery', weatherQuerySchema);
