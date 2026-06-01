import sql from 'mssql';

const config: sql.config = {
  server: process.env.DB_SERVER || 'localhost',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'Scan2Tips#2026',
  database: process.env.DB_NAME || 'Scan2TipsDB',
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  pool: {
    max: 20,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

export const pool = new sql.ConnectionPool(config);
export const connectDB = async () => {
  try {
    await pool.connect();
    console.log('SQL Server connected');
  } catch (err) {
    console.error('SQL Connection failed', err);
    throw err;
  }
};
