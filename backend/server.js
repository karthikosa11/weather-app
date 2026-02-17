const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const allowedOrigins = [process.env.FRONTEND_ORIGIN, 'http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(morgan('dev'));

const mongoConnectionUrl = process.env.MONGODB_URI || 'mongodb://localhost:27017/weather_app';
mongoose.connect(mongoConnectionUrl).then(() => console.log('Connected to MongoDB')).catch(error => console.error('MongoDB error:', error));

app.use('/api/queries', require('./routes/queries'));
app.use('/api/export', require('./routes/export'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use((error, req, res, next) => {
  console.error(error.stack || error);
  let statusCode = error.status || (error.response && error.response.status) || 500;
  if (error.response && error.response.status === 401) statusCode = 502;
  let errorMessage = error.message || 'Something went wrong';
  if (error.response && error.response.status === 401) errorMessage = 'Weather API key invalid or missing. Check .env WEATHER_API_KEY.';
  res.status(statusCode).json({ success: false, error: { code: error.code || 'ERROR', message: errorMessage } });
});

const serverPort = parseInt(process.env.PORT, 10) || 5000;
app.listen(serverPort, () => console.log('Server on port ' + serverPort));
