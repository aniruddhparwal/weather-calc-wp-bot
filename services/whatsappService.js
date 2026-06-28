const axios = require('axios');
const logger = require('../utils/logger');

function createWhatsappService(config) {
  const endpoint = `https://graph.facebook.com/v20.0/${config.meta.phoneNumberId}/messages`;

  async function sendTextMessage(to, body) {
    try {
      const response = await axios.post(
        endpoint,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to,
          type: 'text',
          text: {
            preview_url: false,
            body
          }
        },
        {
          headers: {
            Authorization: `Bearer ${config.meta.accessToken}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      logger.info({ to, messageId: response.data?.messages?.[0]?.id }, 'Sent WhatsApp text message');
      return response.data;
    } catch (err) {
      logger.error({ err }, 'Failed to send WhatsApp text message');
      throw err;
    }
  }

  return {
    sendTextMessage
  };
}

module.exports = createWhatsappService;
