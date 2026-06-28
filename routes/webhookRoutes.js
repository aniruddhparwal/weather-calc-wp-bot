const express = require('express');
const createWebhookController = require('../controllers/webhookController');

function createWebhookRoutes(dependencies) {
  const router = express.Router();
  const webhookController = createWebhookController(dependencies);

  router.get('/webhook/whatsapp', webhookController.verifyWebhook);
  router.post('/webhook/whatsapp', webhookController.handleIncomingMessage);

  return router;
}

module.exports = createWebhookRoutes;
