const { SecretsManagerClient, GetSecretValueCommand } = require('@aws-sdk/client-secrets-manager');
const logger = require('./logger');

async function getSecretJson(secretName, region = process.env.AWS_REGION || 'us-east-1') {
  const client = new SecretsManagerClient({ region });

  try {
    const response = await client.send(new GetSecretValueCommand({ SecretId: secretName }));

    if (!response.SecretString) {
      throw new Error(`Secret ${secretName} did not contain a SecretString payload`);
    }

    return JSON.parse(response.SecretString);
  } catch (err) {
    logger.error({ err }, 'Failed to retrieve or parse AWS Secrets Manager payload');
    throw err;
  }
}

module.exports = {
  getSecretJson
};
