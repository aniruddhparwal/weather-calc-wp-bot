const axios = require('axios');
const logger = require('../utils/logger');

function createWeatherService(config) {
  async function getCurrentWeather(city) {
    try {
      const response = await axios.get(config.weather.baseUrl, {
        params: {
          q: city,
          appid: config.weather.apiKey,
          units: 'metric'
        },
        timeout: 10000
      });

      const payload = response.data;

      return {
        location: [payload.name, payload.sys?.country].filter(Boolean).join(', '),
        temperatureCelsius: payload.main?.temp,
        condition: payload.weather?.[0]?.description || 'Unavailable',
        humidity: payload.main?.humidity
      };
    } catch (err) {
      logger.error({ err }, 'Failed to fetch current weather');
      throw err;
    }
  }

  return {
    getCurrentWeather
  };
}

module.exports = createWeatherService;
