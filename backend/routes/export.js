const express = require('express');
const WeatherQuery = require('../models/WeatherQuery');
const router = express.Router();

router.get('/json', async (req, res, next) => {
  try {
    const queriesList = await WeatherQuery.find().sort({ createdAt: -1 });
    res.setHeader('Content-Disposition', 'attachment; filename=weather_queries.json');
    res.json(queriesList);
  } catch (error) { next(error); }
});

router.get('/csv', async (req, res, next) => {
  try {
    const queriesList = await WeatherQuery.find().sort({ createdAt: -1 });
    const columnHeaders = ['id', 'location', 'name', 'lat', 'lon', 'startDate', 'endDate', 'createdAt'];
    const dataRows = queriesList.map(query => [
      query._id,
      query.inputLocationText,
      query.resolvedLocation.name,
      query.resolvedLocation.lat,
      query.resolvedLocation.lon,
      query.dateRange && query.dateRange.startDate ? new Date(query.dateRange.startDate).toISOString().slice(0, 10) : '',
      query.dateRange && query.dateRange.endDate ? new Date(query.dateRange.endDate).toISOString().slice(0, 10) : '',
      new Date(query.createdAt).toISOString()
    ]);
    const escapeCsvCell = (cell) => '"' + String(cell).replace(/"/g, '""') + '"';
    const csvContent = [columnHeaders.join(','), ...dataRows.map(row => row.map(escapeCsvCell).join(','))].join('\n');
    res.setHeader('Content-Disposition', 'attachment; filename=weather_queries.csv');
    res.setHeader('Content-Type', 'text/csv');
    res.send(csvContent);
  } catch (error) { next(error); }
});

module.exports = router;
