import fs from 'fs';
import mysql from 'mysql2/promise';

let pool = null;

/**
 * Checks whether MySQL / TiDB Cloud connection environment variables are provided.
 * Never pretends a database is configured or connected when credentials are absent.
 */
export function isDbConfigured() {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== '') {
    return true;
  }
  return Boolean(
    process.env.DB_HOST &&
      process.env.DB_HOST.trim() !== '' &&
      process.env.DB_USER &&
      process.env.DB_USER.trim() !== '' &&
      process.env.DB_NAME &&
      process.env.DB_NAME.trim() !== ''
  );
}

/**
 * Resolves TLS/SSL options so the pool connects seamlessly to TiDB Cloud MySQL
 * (port 4000 / *.tidbcloud.com) as well as standard MySQL 8 servers.
 */
export function resolveSslOptions() {
  const host = String(process.env.DB_HOST || '').toLowerCase();
  const port = Number(process.env.DB_PORT || 3306);
  const explicitSsl = String(process.env.DB_SSL || '').toLowerCase();
  const isTiDbHost = host.includes('tidbcloud.com') || port === 4000;

  const shouldUseSsl =
    explicitSsl === 'true' || explicitSsl === '1' || (explicitSsl !== 'false' && isTiDbHost);

  if (!shouldUseSsl) {
    return undefined;
  }

  const sslConfig = {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  };

  if (process.env.DB_SSL_CA && process.env.DB_SSL_CA.trim() !== '') {
    const caValue = process.env.DB_SSL_CA.trim();
    sslConfig.ca = caValue.includes('BEGIN CERTIFICATE')
      ? caValue.replace(/\\n/g, '\n')
      : fs.readFileSync(caValue, 'utf8');
  }

  return sslConfig;
}

/**
 * Returns a shared MySQL2 connection pool or throws a structured 503 error
 * when the external MySQL 8 / TiDB Cloud database has not been configured yet.
 */
export function getPool() {
  if (!isDbConfigured()) {
    const err = new Error(
      'MySQL 8 / TiDB Cloud database is not configured. Set DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME in your environment variables.'
    );
    err.statusCode = 503;
    err.code = 'DB_NOT_CONFIGURED';
    throw err;
  }

  if (!pool) {
    const ssl = resolveSslOptions();

    if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== '') {
      pool = mysql.createPool({
        uri: process.env.DATABASE_URL.trim(),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 0,
        timezone: 'Z',
        ...(ssl ? { ssl } : {}),
      });
    } else {
      pool = mysql.createPool({
        host: process.env.DB_HOST.trim(),
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER.trim(),
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME.trim(),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 0,
        timezone: 'Z',
        ...(ssl ? { ssl } : {}),
      });
    }
  }

  return pool;
}

/**
 * Executes a parameterized SQL query using prepared statements.
 */
export async function query(sql, params = []) {
  const activePool = getPool();
  const [rows] = await activePool.execute(sql, params);
  return rows;
}

/**
 * Runs multiple related SQL operations atomically inside a MySQL transaction.
 */
export async function withTransaction(callback) {
  const activePool = getPool();
  const connection = await activePool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Performs an honest live database health check without side effects.
 */
export async function checkDbHealth() {
  const sslEnabled = Boolean(resolveSslOptions());
  const host = String(process.env.DB_HOST || '').toLowerCase();
  const provider = host.includes('tidbcloud.com') ? 'TiDB Cloud MySQL' : 'MySQL 8';

  if (!isDbConfigured()) {
    return {
      configured: false,
      connected: false,
      engine: 'mysql2',
      provider,
      sslEnabled,
      message:
        'MySQL environment variables (DB_HOST, DB_USER, DB_NAME) are not set. Connect a local MySQL 8 or TiDB Cloud database when ready.',
    };
  }

  try {
    const activePool = getPool();
    await activePool.query('SELECT 1 AS ok');
    return {
      configured: true,
      connected: true,
      engine: 'mysql2',
      provider,
      sslEnabled,
      database: process.env.DB_NAME || 'connected',
      message: `Connected to ${provider}${sslEnabled ? ' (TLS enabled)' : ''}.`,
    };
  } catch (error) {
    return {
      configured: true,
      connected: false,
      engine: 'mysql2',
      provider,
      sslEnabled,
      message: `${provider} connection failed: ${error.message}`,
    };
  }
}
