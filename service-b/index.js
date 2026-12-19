const http = require('http');
http.createServer((req, res) => res.end('service-b (libX@2.1.0)\n')).listen(3002);
