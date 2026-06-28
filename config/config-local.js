require('dotenv').config();

function getLocalConfig() {
  return {
    env: process.env.NODE_ENV || 'local',
    port: Number(process.env.PORT || 3000),
    logLevel: process.env.LOG_LEVEL || 'info',
    aws: {
      region: process.env.AWS_REGION || 'us-east-1',
      secretName: process.env.AWS_SECRET_NAME || ''
    },
    meta: {
      accessToken: process.env.META_WHATSAPP_TOKEN || '',
      phoneNumberId: process.env.META_PHONE_NUMBER_ID || '',
      verifyToken: process.env.META_VERIFY_TOKEN || ''
    },
    weather: {
      apiKey: process.env.OPENWEATHER_API_KEY || '',
      baseUrl: 'https://api.openweathermap.org/data/2.5/weather'
    }
  };
}

module.exports = getLocalConfig;
