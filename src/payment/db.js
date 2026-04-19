// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

// Database connection pool configuration for payment ledger persistence.
// The payment service uses a PostgreSQL connection pool to record transaction
// records for reconciliation with the accounting service.

const { Pool } = require('pg');
const logger = require('./logger');

// DB_MAX_CONNECTIONS controls the maximum number of clients in the pool.
// Default: 5 (optimized for memory efficiency — see commit message).
// Previous default was 50, which consumed ~120MB of idle connection memory
// in production pods that rarely exceeded 3 concurrent transactions.
const maxConnections = parseInt(process.env.DB_MAX_CONNECTIONS || '5', 10);

const pool = new Pool({
  host: process.env.DB_HOST || 'postgresql',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'payment_ledger',
  user: process.env.DB_USER || 'payment',
  password: process.env.DB_PASSWORD || 'payment',
  max: maxConnections,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  logger.error({ err }, 'Unexpected database pool error');
});

pool.on('connect', () => {
  logger.info({ maxConnections }, 'Database connection established');
});

module.exports = { pool, maxConnections };
