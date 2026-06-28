const logger = require('../utils/logger');

const FALLBACK_GUIDE = 'Available commands:\n1. weather [City Name]\n2. calc [Expression]';

function formatWeatherResponse(weather) {
  return [
    `Location: ${weather.location}`,
    `Temperature: ${weather.temperatureCelsius}°C`,
    `Weather Condition: ${weather.condition}`,
    `Humidity: ${weather.humidity}%`
  ].join('\n');
}

function createWebhookController({ config, whatsappService, weatherService, calculatorService }) {
  function verifyWebhook(req, res) {
    try {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];

      if (mode === 'subscribe' && token === config.meta.verifyToken && challenge) {
        logger.info({ mode }, 'Verified WhatsApp webhook challenge');
        return res.status(200).send(challenge);
      }

      logger.info({ mode }, 'Rejected WhatsApp webhook verification attempt');
      return res.sendStatus(403);
    } catch (err) {
      logger.error({ err }, 'Failed during WhatsApp webhook verification');
      return res.sendStatus(500);
    }
  }

  async function handleIncomingMessage(req, res) {
    try {
      const message = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
      const from = message?.from;
      const text = message?.text?.body?.trim();

      logger.info({ from, messageType: message?.type, text }, 'Received WhatsApp webhook message');

      if (!from || !text) {
        return res.sendStatus(200);
      }

      const responseText = await routeCommand(text);
      await whatsappService.sendTextMessage(from, responseText);

      return res.sendStatus(200);
    } catch (err) {
      logger.error({ err }, 'Failed to process incoming WhatsApp webhook message');
      return res.sendStatus(200);
    }
  }

  async function routeCommand(text) {
    const weatherMatch = text.match(/^\/?weather\s+(.+)$/i);
    if (weatherMatch) {
      const city = weatherMatch[1].trim();
      const weather = await weatherService.getCurrentWeather(city);
      return formatWeatherResponse(weather);
    }

    const calcMatch = text.match(/^\/?calc\s+(.+)$/i);
    if (calcMatch) {
      const expression = calcMatch[1].trim();
      const result = await calculatorService.calculate(expression);
      return `Result: ${result}`;
    }

    return FALLBACK_GUIDE;
  }

  return {
    verifyWebhook,
    handleIncomingMessage
  };
}

module.exports = createWebhookController;
