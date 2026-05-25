import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import facultyRoutes from './routes/facultyRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// ESM __dirname resolution
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware Setup
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve API Routes
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/faculty', facultyRoutes);

// Serve Frontend Static Files
// The client folder is situated in the root (one directory up from server/)
const clientPath = path.join(__dirname, '../client');
app.use(express.static(clientPath));

// Wildcard fallback to serve index.html for undefined routes (supporting routing/refresh)
app.get('*', (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  Student Record Management System Server Started `);
  console.log(`  Running on: http://localhost:${PORT}             `);
  console.log(`==================================================`);
});
