import express from 'express';
import { getStudentDetails, getStudentMarks, getStudentAttendance } from '../controllers/studentController.js';

const router = express.Router();

router.get('/details/:id', getStudentDetails);
router.get('/marks/:id', getStudentMarks);
router.get('/attendance/:id', getStudentAttendance);

export default router;
