import pool from '../db.js';

// Student Login
export const studentLogin = async (req, res) => {
  try {
    const { usn, password } = req.body;

    // Validation
    if (!usn || !password) {
      return res.status(400).json({ success: false, message: 'Please provide USN and Password' });
    }

    // Query database for student
    const [rows] = await pool.execute(
      'SELECT id, name, usn FROM students WHERE usn = ? AND password = ?',
      [usn, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid USN or Password' });
    }

    const student = rows[0];
    return res.status(200).json({
      success: true,
      message: 'Student logged in successfully',
      student: {
        id: student.id,
        name: student.name,
        usn: student.usn
      }
    });
  } catch (error) {
    console.error('Error during student login:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Faculty Login
export const facultyLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Please provide Username and Password' });
    }

    // Query database for faculty
    const [rows] = await pool.execute(
      'SELECT id, username FROM faculty WHERE username = ? AND password = ?',
      [username, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid Username or Password' });
    }

    const faculty = rows[0];
    return res.status(200).json({
      success: true,
      message: 'Faculty logged in successfully',
      faculty: {
        id: faculty.id,
        username: faculty.username
      }
    });
  } catch (error) {
    console.error('Error during faculty login:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};
