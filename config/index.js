require("dotenv").config();

const getLocalConfig = require("./config-local");
const mapStageConfig = require("./config-stage");
const mapProdConfig = require("./config-prod");
const { getSecretJson } = require("../utils/awsSecrets");
const logger = require("../utils/logger");

function assertRequiredConfig(config) {
  const requiredValues = {
    META_WHATSAPP_TOKEN: config.meta.accessToken,
    META_PHONE_NUMBER_ID: config.meta.phoneNumberId,
    META_VERIFY_TOKEN: config.meta.verifyToken,
    OPENWEATHER_API_KEY: config.weather.apiKey,
  };

  const missingKeys = Object.entries(requiredValues)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingKeys.length > 0) {
    throw new Error(
      `Missing required configuration values: ${missingKeys.join(", ")}`,
    );
  }
}

async function loadConfig() {
  const nodeEnv = process.env.NODE_ENV || "local";

  if (nodeEnv === "local" || nodeEnv === "development" || nodeEnv === "test") {
    const config = getLocalConfig();
    assertRequiredConfig(config);
    return config;
  }

  if (!process.env.AWS_SECRET_NAME) {
    throw new Error(
      "AWS_SECRET_NAME is required for stage and prod environments",
    );
  }

  try {
    const secretPayload = await getSecretJson(
      process.env.AWS_SECRET_NAME,
      process.env.AWS_REGION,
    );
    const config =
      nodeEnv === "prod" || nodeEnv === "production"
        ? mapProdConfig(secretPayload)
        : mapStageConfig(secretPayload);

    assertRequiredConfig(config);
    return config;
  } catch (err) {
    logger.error({ err }, "Failed to load runtime configuration");
    throw err;
  }
}

module.exports = {
  loadConfig,
};
