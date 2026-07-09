import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import cors from 'cors';
import morgan from 'morgan';

const app = express();

app.use(cors());
app.use(morgan('dev'));

const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const reportServiceUrl = process.env.REPORT_SERVICE_URL || 'http://localhost:3002';

// Route for Auth Service
app.use('/auth', createProxyMiddleware({
  target: authServiceUrl,
  changeOrigin: true,
  pathRewrite: {
    '^/auth': '',
  },
}));

// Route for Report Service
app.use('/api', createProxyMiddleware({
  target: reportServiceUrl,
  changeOrigin: true,
  pathRewrite: {
    '^/api': '',
  },
}));

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`API Gateway listening on port ${port}`);
});
