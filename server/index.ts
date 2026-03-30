import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from './paypal';

const app = express();
const PORT = parseInt(process.env.PORT || '5000');

app.use(cors());
app.use(express.json());

// PayPal API routes
app.get("/api/paypal/setup", async (req, res) => {
  await loadPaypalDefault(req, res);
});

app.post("/api/paypal/order", async (req, res) => {
  await createPaypalOrder(req, res);
});

app.post("/api/paypal/order/:orderID/capture", async (req, res) => {
  await capturePaypalOrder(req, res);
});

// Serve static files from dist folder
const distPath = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  console.log('Serving static files from:', distPath);
  app.use(express.static(distPath));
  
  // SPA fallback - Express 5 uses {*path} syntax
  app.get('/{*path}', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
