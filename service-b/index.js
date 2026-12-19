const http = require('http');
http.createServer((req, res) => res.end('service-b\n')).listen(3002);
