function mapStageConfig(secretPayload) {
  return {
    env: 'stage',
    port: Number(process.env.PORT || secretPayload.PORT || 3000),
    logLevel: process.env.LOG_LEVEL || secretPayload.LOG_LEVEL || 'info',
    aws: {
      region: process.env.AWS_REGION || secretPayload.AWS_REGION || 'us-east-1',
      secretName: process.env.AWS_SECRET_NAME
    },
    meta: {
      accessToken: secretPayload.META_WHATSAPP_TOKEN,
      phoneNumberId: secretPayload.META_PHONE_NUMBER_ID,
      verifyToken: secretPayload.META_VERIFY_TOKEN
    },
    weather: {
      apiKey: secretPayload.OPENWEATHER_API_KEY,
      baseUrl: secretPayload.OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5/weather'
    }
  };
}

module.exports = mapStageConfig;
