const logger = require('../utils/logger');

const TOKEN_PATTERN = /\d+(?:\.\d+)?|[()+\-*/]/g;

function tokenize(expression) {
  const normalizedExpression = expression.replace(/\s+/g, '');
  const tokens = [];
  let cursor = 0;
  let match;

  TOKEN_PATTERN.lastIndex = 0;

  while ((match = TOKEN_PATTERN.exec(normalizedExpression)) !== null) {
    if (match.index !== cursor) {
      throw new Error('Expression contains unsupported characters');
    }

    tokens.push(match[0]);
    cursor = TOKEN_PATTERN.lastIndex;
  }

  if (cursor !== normalizedExpression.length) {
    throw new Error('Expression contains unsupported characters');
  }

  return tokens;
}

function parseExpression(tokens) {
  let position = 0;

  function peek() {
    return tokens[position];
  }

  function consume(expected) {
    const token = tokens[position];
    if (expected && token !== expected) {
      throw new Error(`Expected "${expected}"`);
    }
    position += 1;
    return token;
  }

  function parseFactor() {
    const token = peek();

    if (token === '+') {
      consume('+');
      return parseFactor();
    }

    if (token === '-') {
      consume('-');
      return -parseFactor();
    }

    if (token === '(') {
      consume('(');
      const value = parseAddSubtract();
      consume(')');
      return value;
    }

    if (/^\d+(?:\.\d+)?$/.test(token || '')) {
      consume();
      return Number(token);
    }

    throw new Error('Invalid expression syntax');
  }

  function parseMultiplyDivide() {
    let value = parseFactor();

    while (peek() === '*' || peek() === '/') {
      const operator = consume();
      const nextValue = parseFactor();

      if (operator === '*') {
        value *= nextValue;
      } else {
        if (nextValue === 0) {
          throw new Error('Division by zero is not allowed');
        }
        value /= nextValue;
      }
    }

    return value;
  }

  function parseAddSubtract() {
    let value = parseMultiplyDivide();

    while (peek() === '+' || peek() === '-') {
      const operator = consume();
      const nextValue = parseMultiplyDivide();

      if (operator === '+') {
        value += nextValue;
      } else {
        value -= nextValue;
      }
    }

    return value;
  }

  const result = parseAddSubtract();

  if (position !== tokens.length) {
    throw new Error('Unexpected trailing expression tokens');
  }

  if (!Number.isFinite(result)) {
    throw new Error('Expression result is not finite');
  }

  return result;
}

async function calculate(expression) {
  try {
    if (!expression || typeof expression !== 'string') {
      throw new Error('Expression is required');
    }

    const tokens = tokenize(expression);

    if (tokens.length === 0) {
      throw new Error('Expression is required');
    }

    return parseExpression(tokens);
  } catch (err) {
    logger.error({ err }, 'Failed to calculate arithmetic expression');
    throw err;
  }
}

module.exports = {
  calculate
};
