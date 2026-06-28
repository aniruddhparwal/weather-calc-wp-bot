const bunyan = require('bunyan');

const logger = bunyan.createLogger({
  name: process.env.APP_NAME || 'weather-calc-wp-bot',
  level: process.env.LOG_LEVEL || 'info',
  serializers: {
    err: bunyan.stdSerializers.err,
    req: bunyan.stdSerializers.req,
    res: bunyan.stdSerializers.res
  }
});

module.exports = logger;
