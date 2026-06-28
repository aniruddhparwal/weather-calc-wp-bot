const express = require('express');
const helmet = require('helmet');

const { loadConfig } = require('./config');
const logger = require('./utils/logger');
const createWebhookRoutes = require('./routes/webhookRoutes');
const createWhatsappService = require('./services/whatsappService');
const createWeatherService = require('./services/weatherService');
const calculatorService = require('./services/calculatorService');

async function bootstrap() {
  try {
    const config = await loadConfig();
    const app = express();

    app.use(helmet());
    app.use(express.json({ limit: '1mb' }));

    app.use((req, res, next) => {
      logger.info({ req }, 'Incoming HTTP request');
      res.on('finish', () => {
        logger.info({ req, res }, 'Completed HTTP request');
      });
      next();
    });

    app.get('/health', (req, res) => {
      res.status(200).json({ status: 'ok', env: config.env });
    });

    const whatsappService = createWhatsappService(config);
    const weatherService = createWeatherService(config);

    app.use(createWebhookRoutes({
      config,
      whatsappService,
      weatherService,
      calculatorService
    }));

    app.use((err, _req, res, _next) => {
      logger.error({ err }, 'Unhandled Express error');
      res.sendStatus(500);
    });

    const server = app.listen(config.port, () => {
      logger.info({ port: config.port, env: config.env }, 'WhatsApp utility chatbot service started');
    });

    return { app, server, config };
  } catch (err) {
    logger.error({ err }, 'Failed to bootstrap application');
    process.exitCode = 1;
    throw err;
  }
}

if (require.main === module) {
  bootstrap();
}

module.exports = {
  bootstrap
};
