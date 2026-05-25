import express from 'express';
import { studentLogin, facultyLogin } from '../controllers/authController.js';

const router = express.Router();

router.post('/student-login', studentLogin);
router.post('/faculty-login', facultyLogin);

export default router;
