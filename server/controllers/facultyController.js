import pool from '../db.js';

// Get list of all students (for dropdowns)
export const getAllStudents = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name, usn FROM students ORDER BY usn');
    return res.status(200).json({ success: true, students: rows });
  } catch (error) {
    console.error('Error fetching students list:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Get list of all subjects (for dropdowns)
export const getAllSubjects = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, subject_name FROM subjects ORDER BY id');
    return res.status(200).json({ success: true, subjects: rows });
  } catch (error) {
    console.error('Error fetching subjects list:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Upload or update marks for a student in a subject
export const uploadMarks = async (req, res) => {
  try {
    const { student_id, subject_id, ia1, ia2, ia3, cta } = req.body;

    // Field presence validation
    if (student_id === undefined || subject_id === undefined || ia1 === undefined || ia2 === undefined || ia3 === undefined || cta === undefined) {
      return res.status(400).json({ success: false, message: 'All fields (student_id, subject_id, ia1, ia2, ia3, cta) are required.' });
    }

    // Convert to integers
    const studentId = parseInt(student_id);
    const subjectId = parseInt(subject_id);
    const mIa1 = parseInt(ia1);
    const mIa2 = parseInt(ia2);
    const mIa3 = parseInt(ia3);
    const mCta = parseInt(cta);

    // Range checks
    if (isNaN(studentId) || isNaN(subjectId) || isNaN(mIa1) || isNaN(mIa2) || isNaN(mIa3) || isNaN(mCta)) {
      return res.status(400).json({ success: false, message: 'Marks and IDs must be valid numeric values.' });
    }

    if (mIa1 < 0 || mIa1 > 20 || mIa2 < 0 || mIa2 > 20 || mIa3 < 0 || mIa3 > 20) {
      return res.status(400).json({ success: false, message: 'IA marks must be between 0 and 20.' });
    }

    if (mCta < 0 || mCta > 10) {
      return res.status(400).json({ success: false, message: 'CTA marks must be between 0 and 10.' });
    }

    // Calculate CIE: Best 2 of IA1, IA2, IA3 + CTA
    const ias = [mIa1, mIa2, mIa3];
    ias.sort((a, b) => b - a); // sort descending
    const bestTwoSum = ias[0] + ias[1];
    const cie = bestTwoSum + mCta;

    // Upsert into Marks table
    await pool.execute(
      `INSERT INTO marks (student_id, subject_id, ia1, ia2, ia3, cta, cie)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         ia1 = VALUES(ia1), 
         ia2 = VALUES(ia2), 
         ia3 = VALUES(ia3), 
         cta = VALUES(cta), 
         cie = VALUES(cie)`,
      [studentId, subjectId, mIa1, mIa2, mIa3, mCta, cie]
    );

    return res.status(200).json({
      success: true,
      message: 'Marks uploaded successfully',
      data: {
        student_id: studentId,
        subject_id: subjectId,
        ia1: mIa1,
        ia2: mIa2,
        ia3: mIa3,
        cta: mCta,
        cie: cie
      }
    });
  } catch (error) {
    console.error('Error uploading marks:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Upload or update attendance for a student in a subject
export const uploadAttendance = async (req, res) => {
  try {
    const { student_id, subject_id, attendance_percentage } = req.body;

    if (student_id === undefined || subject_id === undefined || attendance_percentage === undefined) {
      return res.status(400).json({ success: false, message: 'All fields (student_id, subject_id, attendance_percentage) are required.' });
    }

    const studentId = parseInt(student_id);
    const subjectId = parseInt(subject_id);
    const attendanceVal = parseInt(attendance_percentage);

    if (isNaN(studentId) || isNaN(subjectId) || isNaN(attendanceVal)) {
      return res.status(400).json({ success: false, message: 'All fields must be valid numeric values.' });
    }

    if (attendanceVal < 0 || attendanceVal > 100) {
      return res.status(400).json({ success: false, message: 'Attendance percentage must be between 0 and 100.' });
    }

    // Upsert into Attendance table
    await pool.execute(
      `INSERT INTO attendance (student_id, subject_id, attendance_percentage)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         attendance_percentage = VALUES(attendance_percentage)`,
      [studentId, subjectId, attendanceVal]
    );

    return res.status(200).json({
      success: true,
      message: 'Attendance uploaded successfully',
      data: {
        student_id: studentId,
        subject_id: subjectId,
        attendance_percentage: attendanceVal
      }
    });
  } catch (error) {
    console.error('Error uploading attendance:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};
