const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const weatherApiKey = process.env.WEATHER_API_KEY || process.env.WEATHERAPI_KEY;
const weatherApiBaseUrl = 'https://api.weatherapi.com/v1';

function getIconUrl(iconPath) {
  if (!iconPath) return '';
  if (iconPath.startsWith('http')) return iconPath;
  if (iconPath.startsWith('//')) return 'https:' + iconPath;
  return iconPath;
}

function getWeatherErrorMessage(error) {
  if (error.response && error.response.status === 404) return 'Location not found.';
  if (error.response && error.response.status === 400) return 'Location not found. Try different location';
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return 'Request timed out. Try again.';
  if (error.response && error.response.status >= 500) return 'Weather service is down. Try again later.';
  if (error.response && error.response.data && error.response.data.error && error.response.data.error.message) return error.response.data.error.message;
  return error.message || 'Could not get weather.';
}

async function geocodeLocation(input) {
  if (!weatherApiKey) throw new Error('Weather API key not set.');
  const trimmedInput = input.trim();
  const isCoordinates = /^-?\d+\.?\d*,\s*-?\d+\.?\d*$/.test(trimmedInput);
  if (isCoordinates) {
    const parts = trimmedInput.split(',');
    const latitude = parseFloat(parts[0]);
    const longitude = parseFloat(parts[1]);
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) throw new Error('Invalid coordinates.');
  }
  const encodedQuery = encodeURIComponent(trimmedInput);
  try {
    // get location from weather api
    const response = await axios.get(weatherApiBaseUrl + '/current.json?key=' + weatherApiKey + '&q=' + encodedQuery, { timeout: 10000 });
    const locationData = response.data.location;
    if (!locationData) throw new Error('Location not found.');
    return { name: locationData.name || '', country: locationData.country || '', state: locationData.region || '', lat: locationData.lat, lon: locationData.lon };
  } catch (error) {
    throw new Error(getWeatherErrorMessage(error));
  }
}

async function fetchCurrentWeather(lat, lon) {
  if (!weatherApiKey) throw new Error('Weather API key not set.');
  try {
    const response = await axios.get(weatherApiBaseUrl + '/current.json?key=' + weatherApiKey + '&q=' + lat + ',' + lon, { timeout: 10000 });
    const currentWeatherData = response.data.current;
    const weatherCondition = currentWeatherData.condition || {};
    const windSpeedMetersPerSecond = currentWeatherData.wind_kph ? currentWeatherData.wind_kph / 3.6 : 0;
    return {
      temp: currentWeatherData.temp_c,
      feelsLike: currentWeatherData.feelslike_c,
      humidity: currentWeatherData.humidity,
      windSpeed: windSpeedMetersPerSecond,
      condition: weatherCondition.text || '',
      icon: getIconUrl(weatherCondition.icon),
      description: weatherCondition.text || ''
    };
  } catch (error) {
    throw new Error(getWeatherErrorMessage(error));
  }
}

async function fetchForecast(lat, lon, days) {
  if (!weatherApiKey) throw new Error('Weather API key not set.');
  let numberOfDays = parseInt(days, 10) || 5;
  if (numberOfDays < 1) numberOfDays = 1;
  if (numberOfDays > 14) numberOfDays = 14;
  try {
    const response = await axios.get(weatherApiBaseUrl + '/forecast.json?key=' + weatherApiKey + '&q=' + lat + ',' + lon + '&days=' + numberOfDays, { timeout: 10000 });
    const forecastDayList = (response.data.forecast && response.data.forecast.forecastday) || [];
    return forecastDayList;
  } catch (error) {
    throw new Error(getWeatherErrorMessage(error));
  }
}

function toDateString(date) {
  return new Date(date).toISOString().slice(0, 10);
}

function aggregateForecastToDaily(forecastDayList, dateRange) {
  if (!forecastDayList || forecastDayList.length === 0) return [];
  function formatSingleDay(forecastDay) {
    const dayData = forecastDay.day || {};
    const dayCondition = dayData.condition || {};
    return {
      date: new Date(forecastDay.date + 'T12:00:00Z'),
      minTemp: dayData.mintemp_c,
      maxTemp: dayData.maxtemp_c,
      icon: getIconUrl(dayCondition.icon),
      description: (dayCondition.text || '')
    };
  }
  if (dateRange && dateRange.startDate && dateRange.endDate) {
    const startDateString = toDateString(dateRange.startDate);
    const endDateString = toDateString(dateRange.endDate);
    return forecastDayList.filter(day => day.date >= startDateString && day.date <= endDateString).map(formatSingleDay);
  }
  const todayString = toDateString(new Date());
  return forecastDayList.filter(day => day.date >= todayString).slice(0, 5).map(formatSingleDay);
}

function computeRangeSummary(dailyForecast, startDate, endDate) {
  if (!startDate || !endDate) return null;
  const startDateString = toDateString(startDate);
  const endDateString = toDateString(endDate);
  const daysInRange = dailyForecast.filter(day => toDateString(day.date) >= startDateString && toDateString(day.date) <= endDateString);
  if (daysInRange.length === 0) {
    return { startDate: new Date(startDate), endDate: new Date(endDate), minTemp: null, maxTemp: null, avgTemp: null, notes: 'No forecast for these dates.' };
  }
  const allTemperatures = [];
  daysInRange.forEach(day => { allTemperatures.push(day.minTemp); allTemperatures.push(day.maxTemp); });
  const temperatureSum = allTemperatures.reduce((previousSum, currentTemp) => previousSum + currentTemp, 0);
  return {
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    minTemp: Math.min(...allTemperatures),
    maxTemp: Math.max(...allTemperatures),
    avgTemp: Math.round((temperatureSum / allTemperatures.length) * 10) / 10,
    notes: null
  };
}

module.exports = {
  geocodeLocation,
  fetchCurrentWeather,
  fetchForecast,
  aggregateForecastToDaily,
  computeRangeSummary
};
