/**
 * Student Record Management System - Frontend Controller
 * Handles Session Guarding, API Communication, Dynamic Content Generation, 
 * Form Validations, and Live Academic Calculations.
 */

const API_BASE = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Route Guards & Layout Customization
  handleRouteGuards();
  
  // 2. Initialize Navigation & Welcomes
  setupUserSpecificNavbar();

  // 3. Page-Specific Initializers based on DOM identification
  
  // --- AUTH PAGES ---
  const studentLoginForm = document.getElementById('student-login-form');
  if (studentLoginForm) {
    studentLoginForm.addEventListener('submit', handleStudentLogin);
  }

  const facultyLoginForm = document.getElementById('faculty-login-form');
  if (facultyLoginForm) {
    facultyLoginForm.addEventListener('submit', handleFacultyLogin);
  }

  // --- STUDENT PAGES ---
  if (document.getElementById('student-dashboard-sec')) {
    renderStudentDashboardWelcome();
  }

  if (document.getElementById('student-details-container')) {
    loadStudentDetails();
  }

  if (document.getElementById('student-marks-table-body')) {
    loadStudentMarks();
  }

  if (document.getElementById('student-attendance-table-body')) {
    loadStudentAttendance();
  }

  // --- FACULTY PAGES ---
  if (document.getElementById('faculty-dashboard-sec')) {
    renderFacultyDashboardWelcome();
  }

  if (document.getElementById('upload-marks-form')) {
    initializeUploadMarksPage();
  }

  if (document.getElementById('upload-attendance-form')) {
    initializeUploadAttendancePage();
  }

  // --- GENERAL EVENT HANDLERS ---
  const logoutBtns = document.querySelectorAll('.logout-btn');
  logoutBtns.forEach(btn => {
    btn.addEventListener('click', handleLogout);
  });
});

/* ==========================================
   ROUTE GUARDS & SESSION MANAGEMENT
   ========================================== */

function handleRouteGuards() {
  const path = window.location.pathname;
  
  // Checking student directory pages
  if (path.includes('/student/')) {
    const studentId = localStorage.getItem('student_id');
    if (!studentId) {
      window.location.href = '../student-login.html';
    }
  }
  
  // Checking faculty directory pages
  if (path.includes('/faculty/')) {
    const facultyUsername = localStorage.getItem('faculty_username');
    if (!facultyUsername) {
      window.location.href = '../faculty-login.html';
    }
  }
}

function setupUserSpecificNavbar() {
  const userGreeting = document.getElementById('user-greeting');
  if (userGreeting) {
    const studentName = localStorage.getItem('student_name');
    const facultyUser = localStorage.getItem('faculty_username');
    
    if (studentName) {
      userGreeting.textContent = `Student: ${studentName}`;
    } else if (facultyUser) {
      userGreeting.textContent = `Faculty: ${facultyUser}`;
    }
  }
}

function handleLogout(e) {
  e.preventDefault();
  localStorage.clear();
  // Redirect back to root directory index.html
  const path = window.location.pathname;
  if (path.includes('/student/') || path.includes('/faculty/')) {
    window.location.href = '../index.html';
  } else {
    window.location.href = 'index.html';
  }
}

/* ==========================================
   AUTHENTICATION LOGIC (LOGIN)
   ========================================== */

async function handleStudentLogin(e) {
  e.preventDefault();
  const usnInput = document.getElementById('usn');
  const passwordInput = document.getElementById('password');
  const errorContainer = document.getElementById('error-container');
  
  errorContainer.innerHTML = ''; // reset error

  const usn = usnInput.value.trim();
  const password = passwordInput.value.trim();

  // Basic HTML5 validation fail-safes
  if (!usn || !password) {
    showError(errorContainer, 'Please fill in all fields.');
    return;
  }

  showLoadingButton(e.submitter, true, 'Logging in...');

  try {
    const response = await fetch(`${API_BASE}/auth/student-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usn, password })
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem('student_id', data.student.id);
      localStorage.setItem('student_name', data.student.name);
      localStorage.setItem('student_usn', data.student.usn);
      window.location.href = 'student/dashboard.html';
    } else {
      showError(errorContainer, data.message || 'Invalid USN or Password');
    }
  } catch (error) {
    console.error('Student login fetch error:', error);
    showError(errorContainer, 'Failed to connect to the server. Please ensure the backend is running.');
  } finally {
    showLoadingButton(e.submitter, false, 'Login');
  }
}

async function handleFacultyLogin(e) {
  e.preventDefault();
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const errorContainer = document.getElementById('error-container');

  errorContainer.innerHTML = ''; // reset error

  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    showError(errorContainer, 'Please fill in all fields.');
    return;
  }

  showLoadingButton(e.submitter, true, 'Logging in...');

  try {
    const response = await fetch(`${API_BASE}/auth/faculty-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem('faculty_username', data.faculty.username);
      window.location.href = 'faculty/dashboard.html';
    } else {
      showError(errorContainer, data.message || 'Invalid Username or Password');
    }
  } catch (error) {
    console.error('Faculty login fetch error:', error);
    showError(errorContainer, 'Failed to connect to the server. Please ensure the backend is running.');
  } finally {
    showLoadingButton(e.submitter, false, 'Login');
  }
}

/* ==========================================
   STUDENT PAGES FUNCTIONALITY
   ========================================== */

function renderStudentDashboardWelcome() {
  const studentName = localStorage.getItem('student_name') || 'Student';
  const studentUsn = localStorage.getItem('student_usn') || '';
  document.getElementById('student-welcome-title').innerHTML = `Welcome Back, <span class="text-gradient">${studentName}</span>`;
  document.getElementById('student-welcome-subtitle').textContent = `USN: ${studentUsn} | Student Dashboard`;
}

async function loadStudentDetails() {
  const studentId = localStorage.getItem('student_id');
  const detailsContainer = document.getElementById('student-details-container');
  
  showLoader(detailsContainer);

  try {
    const response = await fetch(`${API_BASE}/student/details/${studentId}`);
    const data = await response.json();

    if (data.success) {
      const student = data.student;
      detailsContainer.innerHTML = `
        <div class="row g-4">
          <div class="col-md-6">
            <div class="mb-3">
              <label class="form-label text-secondary fs-6 mb-1">Full Name</label>
              <h5 class="fw-semibold text-white">${student.name}</h5>
            </div>
            <div class="mb-3">
              <label class="form-label text-secondary fs-6 mb-1">University Seat Number (USN)</label>
              <h5 class="fw-semibold text-white">${student.usn}</h5>
            </div>
            <div class="mb-3">
              <label class="form-label text-secondary fs-6 mb-1">Date of Birth</label>
              <h5 class="fw-semibold text-white">${formatDate(student.dob)}</h5>
            </div>
            <div class="mb-3 mb-md-0">
              <label class="form-label text-secondary fs-6 mb-1">Mobile Number</label>
              <h5 class="fw-semibold text-white">+91 ${student.mobile}</h5>
            </div>
          </div>
          <div class="col-md-6">
            <div class="mb-3">
              <label class="form-label text-secondary fs-6 mb-1">Blood Group</label>
              <h5 class="fw-semibold text-white">
                <span class="badge bg-danger bg-opacity-25 text-danger px-3 py-2 border border-danger border-opacity-20">${student.blood_group}</span>
              </h5>
            </div>
            <div class="mb-3">
              <label class="form-label text-secondary fs-6 mb-1">Address</label>
              <p class="text-white mb-0 lh-base" style="font-size: 1.05rem;">${student.address}</p>
            </div>
          </div>
        </div>
      `;
    } else {
      detailsContainer.innerHTML = `<div class="alert alert-premium m-3">${data.message || 'Error loading profile details.'}</div>`;
    }
  } catch (error) {
    console.error('Error fetching student details:', error);
    detailsContainer.innerHTML = `<div class="alert alert-premium m-3">Failed to load details. Ensure backend connection.</div>`;
  }
}

async function loadStudentMarks() {
  const studentId = localStorage.getItem('student_id');
  const tableBody = document.getElementById('student-marks-table-body');
  const tableWrapper = document.getElementById('marks-table-wrapper');

  try {
    const response = await fetch(`${API_BASE}/student/marks/${studentId}`);
    const data = await response.json();

    if (data.success) {
      tableBody.innerHTML = '';
      if (data.marks.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-secondary py-4">No academic marks uploaded yet.</td></tr>`;
        return;
      }

      data.marks.forEach(item => {
        const isNotUploaded = (item.ia1 === 0 && item.ia2 === 0 && item.ia3 === 0 && item.cta === 0);
        
        tableBody.innerHTML += `
          <tr>
            <td class="fw-semibold text-white">${item.subject_name}</td>
            <td>${isNotUploaded ? '-' : item.ia1}</td>
            <td>${isNotUploaded ? '-' : item.ia2}</td>
            <td>${isNotUploaded ? '-' : item.ia3}</td>
            <td>${isNotUploaded ? '-' : item.cta}</td>
            <td>
              <span class="badge ${isNotUploaded ? 'bg-secondary bg-opacity-10 text-secondary' : 'bg-primary bg-opacity-25 text-primary border border-primary border-opacity-20'} px-3 py-2 fs-6">
                ${isNotUploaded ? 'Pending' : item.cie}
              </span>
            </td>
          </tr>
        `;
      });
    } else {
      tableWrapper.innerHTML = `<div class="alert alert-premium">${data.message || 'Failed to fetch marks.'}</div>`;
    }
  } catch (error) {
    console.error('Error loading marks:', error);
    tableWrapper.innerHTML = `<div class="alert alert-premium">Error establishing server connection. Please try again.</div>`;
  }
}

async function loadStudentAttendance() {
  const studentId = localStorage.getItem('student_id');
  const tableBody = document.getElementById('student-attendance-table-body');
  const tableWrapper = document.getElementById('attendance-table-wrapper');

  try {
    const response = await fetch(`${API_BASE}/student/attendance/${studentId}`);
    const data = await response.json();

    if (data.success) {
      tableBody.innerHTML = '';
      if (data.attendance.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="3" class="text-center text-secondary py-4">No attendance record uploaded yet.</td></tr>`;
        return;
      }

      data.attendance.forEach(item => {
        const pct = item.attendance_percentage;
        // Academic threshold: attendance under 75% highlights in red
        const isLowAttendance = pct < 75;
        const progressClass = isLowAttendance ? 'progress-bar-danger-premium' : 'progress-bar-premium';
        const badgeClass = isLowAttendance ? 'bg-danger bg-opacity-25 text-danger border border-danger border-opacity-20' : 'bg-success bg-opacity-25 text-success border border-success border-opacity-20';

        tableBody.innerHTML += `
          <tr>
            <td class="fw-semibold text-white" style="width: 35%;">${item.subject_name}</td>
            <td style="width: 45%;">
              <div class="progress progress-premium">
                <div class="progress-bar ${progressClass}" role="progressbar" style="width: ${pct}%" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"></div>
              </div>
            </td>
            <td class="text-end" style="width: 20%;">
              <span class="badge ${badgeClass} px-3 py-2 fs-6 fw-bold">
                ${pct}%
              </span>
            </td>
          </tr>
        `;
      });
    } else {
      tableWrapper.innerHTML = `<div class="alert alert-premium">${data.message || 'Failed to fetch attendance.'}</div>`;
    }
  } catch (error) {
    console.error('Error loading attendance:', error);
    tableWrapper.innerHTML = `<div class="alert alert-premium">Error establishing server connection. Please try again.</div>`;
  }
}

/* ==========================================
   FACULTY PAGES FUNCTIONALITY
   ========================================== */

function renderFacultyDashboardWelcome() {
  const facultyUser = localStorage.getItem('faculty_username') || 'Faculty Member';
  document.getElementById('faculty-welcome-title').innerHTML = `Welcome back, Prof. <span class="text-gradient">${facultyUser}</span>`;
}

async function initializeUploadMarksPage() {
  const studentSelect = document.getElementById('student_id');
  const subjectSelect = document.getElementById('subject_id');
  const uploadForm = document.getElementById('upload-marks-form');
  const statusContainer = document.getElementById('status-container');
  const cieDisplay = document.getElementById('cie-display');

  // Load select options
  await populateStudentsDropdown(studentSelect);
  await populateSubjectsDropdown(subjectSelect);

  // Setup live calculation listener
  const iaInputs = ['ia1', 'ia2', 'ia3', 'cta'];
  iaInputs.forEach(id => {
    document.getElementById(id).addEventListener('input', calculateLiveCie);
  });

  // Form submission
  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusContainer.innerHTML = '';

    const student_id = studentSelect.value;
    const subject_id = subjectSelect.value;
    const ia1 = document.getElementById('ia1').value;
    const ia2 = document.getElementById('ia2').value;
    const ia3 = document.getElementById('ia3').value;
    const cta = document.getElementById('cta').value;

    if (!student_id || !subject_id || ia1 === '' || ia2 === '' || ia3 === '' || cta === '') {
      showError(statusContainer, 'Please fill in all inputs before submitting.');
      return;
    }

    showLoadingButton(e.submitter, true, 'Saving Marks...');

    try {
      const response = await fetch(`${API_BASE}/faculty/upload-marks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id, subject_id, ia1, ia2, ia3, cta })
      });

      const data = await response.json();

      if (data.success) {
        showSuccess(statusContainer, 'Academic marks stored successfully in the database!');
        // Clear marks fields, but leave select dropdowns to ease uploading subsequent records
        iaInputs.forEach(id => { document.getElementById(id).value = ''; });
        cieDisplay.value = '0';
      } else {
        showError(statusContainer, data.message || 'Error uploading marks.');
      }
    } catch (error) {
      console.error('Error submitting marks:', error);
      showError(statusContainer, 'Server connection failure. Marks not saved.');
    } finally {
      showLoadingButton(e.submitter, false, 'Submit Marks');
    }
  });
}

async function initializeUploadAttendancePage() {
  const studentSelect = document.getElementById('student_id');
  const subjectSelect = document.getElementById('subject_id');
  const uploadForm = document.getElementById('upload-attendance-form');
  const statusContainer = document.getElementById('status-container');

  // Load select options
  await populateStudentsDropdown(studentSelect);
  await populateSubjectsDropdown(subjectSelect);

  // Form submission
  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusContainer.innerHTML = '';

    const student_id = studentSelect.value;
    const subject_id = subjectSelect.value;
    const attendance_percentage = document.getElementById('attendance_percentage').value;

    if (!student_id || !subject_id || attendance_percentage === '') {
      showError(statusContainer, 'Please fill in all inputs before submitting.');
      return;
    }

    showLoadingButton(e.submitter, true, 'Saving Attendance...');

    try {
      const response = await fetch(`${API_BASE}/faculty/upload-attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id, subject_id, attendance_percentage })
      });

      const data = await response.json();

      if (data.success) {
        showSuccess(statusContainer, 'Attendance records updated successfully!');
        document.getElementById('attendance_percentage').value = '';
      } else {
        showError(statusContainer, data.message || 'Error updating attendance.');
      }
    } catch (error) {
      console.error('Error uploading attendance:', error);
      showError(statusContainer, 'Server connection failure. Attendance not saved.');
    } finally {
      showLoadingButton(e.submitter, false, 'Submit Attendance');
    }
  });
}

/* ==========================================
   DROPDOWN POPULATION UTILITIES
   ========================================== */

async function populateStudentsDropdown(selectElement) {
  try {
    const response = await fetch(`${API_BASE}/faculty/students`);
    const data = await response.json();
    if (data.success) {
      selectElement.innerHTML = '<option value="" disabled selected>-- Choose Student (USN + Name) --</option>';
      data.students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.usn} - ${student.name}`;
        selectElement.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Error populating students list:', error);
  }
}

async function populateSubjectsDropdown(selectElement) {
  try {
    const response = await fetch(`${API_BASE}/faculty/subjects`);
    const data = await response.json();
    if (data.success) {
      selectElement.innerHTML = '<option value="" disabled selected>-- Choose Academic Subject --</option>';
      data.subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = subject.subject_name;
        selectElement.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Error populating subjects list:', error);
  }
}

/* ==========================================
   INTERACTIVE CIE CALCULATION
   ========================================== */

function calculateLiveCie() {
  const ia1 = parseInt(document.getElementById('ia1').value) || 0;
  const ia2 = parseInt(document.getElementById('ia2').value) || 0;
  const ia3 = parseInt(document.getElementById('ia3').value) || 0;
  const cta = parseInt(document.getElementById('cta').value) || 0;

  // Real-time constraints feedback
  if (ia1 < 0 || ia1 > 20 || ia2 < 0 || ia2 > 20 || ia3 < 0 || ia3 > 20 || cta < 0 || cta > 10) {
    document.getElementById('cie-display').value = 'Invalid Marks';
    return;
  }

  // CIE logic: Sum of best two IAs + CTA
  const ias = [ia1, ia2, ia3];
  ias.sort((a, b) => b - a); // descending sort
  const bestTwoSum = ias[0] + ias[1];
  const totalCie = bestTwoSum + cta;

  document.getElementById('cie-display').value = totalCie;
}

/* ==========================================
   ALERT, LOADER & VISUAL UTILITIES
   ========================================== */

function showError(container, message) {
  container.innerHTML = `
    <div class="alert alert-premium d-flex align-items-center mb-3">
      <i class="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
      <div>${message}</div>
    </div>
  `;
}

function showSuccess(container, message) {
  container.innerHTML = `
    <div class="alert alert-premium-success d-flex align-items-center mb-3">
      <i class="bi bi-check-circle-fill me-2 fs-5"></i>
      <div>${message}</div>
    </div>
  `;
}

function showLoader(container) {
  container.innerHTML = `
    <div class="d-flex justify-content-center align-items-center py-5">
      <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>
  `;
}

function showLoadingButton(button, isLoading, loadingText = 'Processing...') {
  if (isLoading) {
    button.disabled = true;
    button.dataset.originalText = button.innerHTML;
    button.innerHTML = `
      <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
      ${loadingText}
    `;
  } else {
    button.disabled = false;
    button.innerHTML = button.dataset.originalText || button.innerHTML;
  }
}

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}
