-- Create Database
CREATE DATABASE IF NOT EXISTS student_record_system;
USE student_record_system;

-- 1. Create Students Table
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  usn VARCHAR(20) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  dob DATE NOT NULL,
  mobile VARCHAR(10) NOT NULL,
  blood_group VARCHAR(5) NOT NULL,
  address TEXT NOT NULL
);

-- 2. Create Faculty Table
CREATE TABLE IF NOT EXISTS faculty (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL
);

-- 3. Create Subjects Table
CREATE TABLE IF NOT EXISTS subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject_name VARCHAR(255) NOT NULL
);

-- 4. Create Marks Table
CREATE TABLE IF NOT EXISTS marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject_id INT NOT NULL,
  ia1 INT DEFAULT 0,
  ia2 INT DEFAULT 0,
  ia3 INT DEFAULT 0,
  cta INT DEFAULT 0,
  cie INT DEFAULT 0,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  UNIQUE KEY unique_student_subject_marks (student_id, subject_id)
);

-- 5. Create Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject_id INT NOT NULL,
  attendance_percentage INT DEFAULT 0,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  UNIQUE KEY unique_student_subject_attendance (student_id, subject_id)
);

-- Seed Sample Data

-- Seed Students
INSERT INTO students (id, name, usn, password, dob, mobile, blood_group, address) VALUES
(1, 'Raj Kumar', '1BM21CS001', 'raj123', '2003-05-15', '9876543210', 'O+', '123, 4th Cross, Indiranagar, Bangalore'),
(2, 'Priya Singh', '1BM21CS002', 'priya123', '2003-08-22', '9876543211', 'A+', '456, Outer Ring Road, Marathahalli, Bangalore'),
(3, 'Amit Patel', '1BM21CS003', 'amit123', '2002-11-05', '9876543212', 'B+', '789, HSR Layout, Sector 3, Bangalore'),
(4, 'Neha Sharma', '1BM21CS004', 'neha123', '2003-01-30', '9876543213', 'AB+', '321, 80 Feet Road, Koramangala, Bangalore'),
(5, 'Arjun Verma', '1BM21CS005', 'arjun123', '2002-04-12', '9876543214', 'O-', '654, Bannerghatta Road, Jayanagar, Bangalore')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Seed Faculty
INSERT INTO faculty (id, username, password) VALUES
(1, 'faculty1', 'faculty123'),
(2, 'faculty2', 'faculty456')
ON DUPLICATE KEY UPDATE password=VALUES(password);

-- Seed Subjects
INSERT INTO subjects (id, subject_name) VALUES
(1, 'Data Structures'),
(2, 'Database Management'),
(3, 'Web Development'),
(4, 'Operating Systems'),
(5, 'Computer Networks'),
(6, 'Software Engineering')
ON DUPLICATE KEY UPDATE subject_name=VALUES(subject_name);

-- Seed Sample Marks for Student 1 (Raj Kumar)
-- DS: IA1=18, IA2=20, IA3=15, CTA=10 -> Best 2 are 20, 18. CIE = 20+18+10 = 48
-- DBMS: IA1=19, IA2=18, IA3=17, CTA=9 -> Best 2 are 19, 18. CIE = 19+18+9 = 46
-- WebDev: IA1=20, IA2=19, IA3=18, CTA=10 -> Best 2 are 20, 19. CIE = 20+19+10 = 49
INSERT INTO marks (student_id, subject_id, ia1, ia2, ia3, cta, cie) VALUES
(1, 1, 18, 20, 15, 10, 48),
(1, 2, 19, 18, 17, 9, 46),
(1, 3, 20, 19, 18, 10, 49)
ON DUPLICATE KEY UPDATE 
  ia1=VALUES(ia1), ia2=VALUES(ia2), ia3=VALUES(ia3), cta=VALUES(cta), cie=VALUES(cie);

-- Seed Sample Attendance for Student 1 (Raj Kumar)
INSERT INTO attendance (student_id, subject_id, attendance_percentage) VALUES
(1, 1, 92),
(1, 2, 88),
(1, 3, 95)
ON DUPLICATE KEY UPDATE attendance_percentage=VALUES(attendance_percentage);
