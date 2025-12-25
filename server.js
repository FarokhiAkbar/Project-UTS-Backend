require('dotenv').config();
const app = require('./src/app');
const { connectDB, sequelize } = require('./src/config/database');

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();
    
    // Sync Database (Membuat tabel otomatis di MySQL)
    // NOTE: Avoid running `alter: true` on production or large tables as it can generate large ALTER statements
    // that may hit MySQL limits (e.g., "Too many keys specified"). Use migrations or manual schema changes instead.
    await sequelize.sync();
    console.log('✅ MySQL Database Synced');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://127.0.0.1:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Error starting server:', error);
  }
};

startServer();