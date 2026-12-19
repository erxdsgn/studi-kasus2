const http = require('http');
http.createServer((req, res) => res.end('service-a (libX@1.8.3)\n')).listen(3001);
