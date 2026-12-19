const http = require('http');

/**
 * Mengambil dan memvalidasi nomor port dari environment variable.
 * @param {string} envKey Nama variabel lingkungan.
 * @param {number} fallbackPort Port bawaan jika tidak diatur.
 * @returns {number} Port valid (1-65535).
 */
function resolvePort(envKey, fallbackPort) {
  const rawPort = process.env[envKey];
  if (!rawPort) {
    return fallbackPort;
  }

  const parsedPort = Number.parseInt(rawPort, 10);
  if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
    return fallbackPort;
  }

  return parsedPort;
}

/**
 * Membuat request handler HTTP standar untuk microservice.
 * @param {string} serviceName Nama layanan.
 * @returns {http.RequestListener} Handler HTTP.
 */
function createServiceHandler(serviceName) {
  return (req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'ok', service: serviceName }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`${serviceName}\n`);
  };
}

/**
 * Menjalankan server HTTP dengan penanganan error dan graceful shutdown.
 * @param {{ serviceName: string, port: number }} config Konfigurasi layanan.
 * @returns {http.Server} Instans server aktif.
 */
function startServiceServer({ serviceName, port }) {
  const server = http.createServer(createServiceHandler(serviceName));

  server.on('error', (error) => {
    console.error(`[${serviceName}] gagal berjalan:`, error.message);
    process.exitCode = 1;
  });

  server.listen(port, () => {
    console.log(`[${serviceName}] aktif di port ${port}`);
  });

  const shutdown = (signal) => {
    console.log(`[${serviceName}] menerima ${signal}, menutup koneksi...`);
    server.close(() => process.exit(0));
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));

  return server;
}

const serviceName = process.env.SERVICE_NAME || 'service-a';
const port = resolvePort('PORT', 3001);
startServiceServer({ serviceName, port });
