const http = require('http');
http.createServer((req, res) => res.end('service-a\n')).listen(3001);
