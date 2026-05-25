import express from 'express';
import { getAllStudents, getAllSubjects, uploadMarks, uploadAttendance } from '../controllers/facultyController.js';

const router = express.Router();

router.get('/students', getAllStudents);
router.get('/subjects', getAllSubjects);
router.post('/upload-marks', uploadMarks);
router.post('/upload-attendance', uploadAttendance);

export default router;
