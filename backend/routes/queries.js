const express = require('express');
const { body, validationResult, param } = require('express-validator');
const WeatherQuery = require('../models/WeatherQuery');
const weatherService = require('../services/weatherService');
const youtubeService = require('../services/youtubeService');

const router = express.Router();

function optionalDate(field) {
  return body(field).optional({ values: 'null' }).custom(function (val) {
    if (!val) return true;
    return !isNaN(new Date(val).getTime());
  }).withMessage('Invalid date');
}

function inputType(text) {
  if (/^-?\d+\.?\d*,\s*-?\d+\.?\d*$/.test(text)) return 'coords';
  if (/^\d{5}/.test(text)) return 'zip';
  return 'text';
}

function checkDateRange(dateRange, response) {
  if (!dateRange || !dateRange.startDate || !dateRange.endDate) return null;
  const startDate = new Date(dateRange.startDate);
  const endDate = new Date(dateRange.endDate);
  if (startDate > endDate) { response.status(400).json({ success: false, error: { message: 'Start date must be before end date' } }); return true; }
  const numberOfDays = Math.ceil((endDate - startDate) / (24 * 60 * 60 * 1000));
  if (numberOfDays > 10) { response.status(400).json({ success: false, error: { message: 'Max 10 days' } }); return true; }
  return null;
}

// if validation fails we send error and return true
function validateInput(req, res) {
  const err = validationResult(req);
  if (!err.isEmpty()) {
    res.status(400).json({ success: false, error: { message: err.array()[0].msg } });
    return true;
  }
  return false;
}

router.post('/', [
  body('inputLocationText').trim().notEmpty().withMessage('Location required'),
  optionalDate('dateRange.startDate'),
  optionalDate('dateRange.endDate'),
  body('notes').optional({ values: 'null' }).isString()
], async (req, res, next) => {
  try {
    if (validateInput(req, res)) return;
    if (checkDateRange(req.body.dateRange, res)) return;
    const { inputLocationText, dateRange, notes } = req.body;
    const resolvedLocation = await weatherService.geocodeLocation(inputLocationText);
    const currentWeather = await weatherService.fetchCurrentWeather(resolvedLocation.lat, resolvedLocation.lon);
    const forecastDaysCount = (dateRange && dateRange.startDate) ? 14 : 5;
    const rawForecastList = await weatherService.fetchForecast(resolvedLocation.lat, resolvedLocation.lon, forecastDaysCount);
    const forecastDaily = weatherService.aggregateForecastToDaily(rawForecastList, dateRange);
    let rangeSummary = null;
    if (dateRange && dateRange.startDate) rangeSummary = weatherService.computeRangeSummary(forecastDaily, dateRange.startDate, dateRange.endDate);
    let youtubeVideos = [];
    try { youtubeVideos = await youtubeService.searchVideos(resolvedLocation.name) || []; } catch (error) {}
    const newQuery = new WeatherQuery({
      inputLocationText,
      inputType: inputType(inputLocationText),
      resolvedLocation,
      dateRange: (dateRange && dateRange.startDate) ? dateRange : null,
      weatherSnapshot: { current: currentWeather, forecastDaily, rangeSummary },
      extra: { youtubeVideos },
      notes: notes || ''
    });
    await newQuery.save();
    res.status(201).json({ success: true, data: newQuery });
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    const queriesList = await WeatherQuery.find().sort({ createdAt: -1 });
    res.json({ success: true, data: queriesList });
  } catch (error) { next(error); }
});

router.get('/:id', param('id').isMongoId().withMessage('Invalid ID'), async (req, res, next) => {
  try {
    if (validateInput(req, res)) return;
    const savedQuery = await WeatherQuery.findById(req.params.id);
    if (!savedQuery) return res.status(404).json({ success: false, error: { message: 'Not found.' } });
    res.json({ success: true, data: savedQuery });
  } catch (error) { next(error); }
});

router.put('/:id', [
  param('id').isMongoId().withMessage('Invalid ID'),
  body('inputLocationText').optional().trim().notEmpty(),
  optionalDate('dateRange.startDate'),
  optionalDate('dateRange.endDate'),
  body('notes').optional({ values: 'null' }).isString()
], async (req, res, next) => {
  try {
    if (validateInput(req, res)) return;
    if (checkDateRange(req.body.dateRange, res)) return;
    const savedQuery = await WeatherQuery.findById(req.params.id);
    if (!savedQuery) return res.status(404).json({ success: false, error: { message: 'Not found.' } });
    const { inputLocationText, dateRange, notes } = req.body;
    const locationChanged = inputLocationText && inputLocationText !== savedQuery.inputLocationText;
    const hasDateRange = dateRange && dateRange.startDate && dateRange.endDate;

    if (locationChanged) {
      const resolvedLocation = await weatherService.geocodeLocation(inputLocationText);
      const currentWeather = await weatherService.fetchCurrentWeather(resolvedLocation.lat, resolvedLocation.lon);
      const rawForecastList = await weatherService.fetchForecast(resolvedLocation.lat, resolvedLocation.lon, hasDateRange ? 14 : 5);
      const forecastDaily = weatherService.aggregateForecastToDaily(rawForecastList, dateRange);
      let rangeSummary = hasDateRange ? weatherService.computeRangeSummary(forecastDaily, dateRange.startDate, dateRange.endDate) : null;
      try { savedQuery.extra.youtubeVideos = await youtubeService.searchVideos(resolvedLocation.name) || []; } catch (error) {}
      savedQuery.inputLocationText = inputLocationText;
      savedQuery.inputType = inputType(inputLocationText);
      savedQuery.resolvedLocation = resolvedLocation;
      savedQuery.weatherSnapshot = { current: currentWeather, forecastDaily, rangeSummary };
    } else if (hasDateRange) {
      const rawForecastList = await weatherService.fetchForecast(savedQuery.resolvedLocation.lat, savedQuery.resolvedLocation.lon, 14);
      const forecastDaily = weatherService.aggregateForecastToDaily(rawForecastList, dateRange);
      const rangeSummary = weatherService.computeRangeSummary(forecastDaily, dateRange.startDate, dateRange.endDate);
      savedQuery.weatherSnapshot.forecastDaily = forecastDaily;
      savedQuery.weatherSnapshot.rangeSummary = rangeSummary;
    }
    if (dateRange !== undefined) savedQuery.dateRange = (dateRange && dateRange.startDate) ? dateRange : null;
    if (notes !== undefined) savedQuery.notes = notes;
    await savedQuery.save();
    res.json({ success: true, data: savedQuery });
  } catch (error) { next(error); }
});

router.delete('/:id', param('id').isMongoId().withMessage('Invalid ID'), async (req, res, next) => {
  try {
    if (validateInput(req, res)) return;
    const deletedQuery = await WeatherQuery.findByIdAndDelete(req.params.id);
    if (!deletedQuery) return res.status(404).json({ success: false, error: { message: 'Not found.' } });
    res.json({ success: true, message: 'Deleted.' });
  } catch (error) { next(error); }
});

router.get('/:id/youtube', param('id').isMongoId().withMessage('Invalid ID'), async (req, res, next) => {
  try {
    if (validateInput(req, res)) return;
    const savedQuery = await WeatherQuery.findById(req.params.id);
    if (!savedQuery) return res.status(404).json({ success: false, error: { message: 'Not found.' } });
    const videos = await youtubeService.searchVideos(savedQuery.resolvedLocation.name);
    if (videos) { savedQuery.extra.youtubeVideos = videos; await savedQuery.save(); }
    res.json({ success: true, data: videos || savedQuery.extra.youtubeVideos });
  } catch (error) { next(error); }
});

module.exports = router;
