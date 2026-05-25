import pool from '../db.js';

// Get student details by ID
export const getStudentDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ success: false, message: 'Student ID is required' });
    }

    const [rows] = await pool.execute(
      'SELECT id, name, usn, DATE_FORMAT(dob, "%Y-%m-%d") as dob, mobile, blood_group, address FROM students WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    return res.status(200).json({ success: true, student: rows[0] });
  } catch (error) {
    console.error('Error fetching student details:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Get student marks by ID
export const getStudentMarks = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ success: false, message: 'Student ID is required' });
    }

    // Left join ensures all subjects are displayed even if no marks have been uploaded yet
    const [rows] = await pool.execute(
      `SELECT s.id as subject_id, s.subject_name, 
              COALESCE(m.ia1, 0) as ia1, 
              COALESCE(m.ia2, 0) as ia2, 
              COALESCE(m.ia3, 0) as ia3, 
              COALESCE(m.cta, 0) as cta, 
              COALESCE(m.cie, 0) as cie
       FROM subjects s
       LEFT JOIN marks m ON s.id = m.subject_id AND m.student_id = ?
       ORDER BY s.id`,
      [id]
    );

    return res.status(200).json({ success: true, marks: rows });
  } catch (error) {
    console.error('Error fetching student marks:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Get student attendance by ID
export const getStudentAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ success: false, message: 'Student ID is required' });
    }

    // Left join ensures all subjects are displayed even if no attendance has been uploaded yet
    const [rows] = await pool.execute(
      `SELECT s.id as subject_id, s.subject_name, 
              COALESCE(a.attendance_percentage, 0) as attendance_percentage
       FROM subjects s
       LEFT JOIN attendance a ON s.id = a.subject_id AND a.student_id = ?
       ORDER BY s.id`,
      [id]
    );

    return res.status(200).json({ success: true, attendance: rows });
  } catch (error) {
    console.error('Error fetching student attendance:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};
