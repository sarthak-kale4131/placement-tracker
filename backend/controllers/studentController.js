const db = require('../config/db');

// Get student profile by user ID
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      `SELECT s.*, u.name, u.email, 
       t.aptitude_score, t.coding_score, t.interview_score
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       LEFT JOIN tests t ON s.id = t.student_id
       WHERE s.user_id = ?`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Student profile not found.' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('GetProfile error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Update student profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { cgpa, branch, skills, os_marks, dbms_marks, dsa_marks } = req.body;

    await db.query(
      `UPDATE students SET cgpa = ?, branch = ?, skills = ?, 
       os_marks = ?, dbms_marks = ?, dsa_marks = ?
       WHERE user_id = ?`,
      [cgpa, branch, skills, os_marks, dbms_marks, dsa_marks, userId]
    );

    res.json({ message: 'Profile updated successfully.' });
  } catch (error) {
    console.error('UpdateProfile error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get all students (admin/recruiter)
exports.getAllStudents = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, u.name, u.email,
       t.aptitude_score, t.coding_score, t.interview_score,
       (s.cgpa * 10 + COALESCE(t.aptitude_score, 0) + COALESCE(t.coding_score, 0) + COALESCE(t.interview_score, 0)) as total_score
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       LEFT JOIN tests t ON s.id = t.student_id
       ORDER BY total_score DESC`
    );

    res.json(rows);
  } catch (error) {
    console.error('GetAllStudents error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.id, u.name, s.cgpa, s.branch, s.placement_status,
       t.aptitude_score, t.coding_score, t.interview_score,
       (s.cgpa * 10 + COALESCE(t.aptitude_score, 0) + COALESCE(t.coding_score, 0) + COALESCE(t.interview_score, 0)) as total_score
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       LEFT JOIN tests t ON s.id = t.student_id
       ORDER BY total_score DESC
       LIMIT 20`
    );

    // Add rank
    const leaderboard = rows.map((row, index) => ({
      ...row,
      rank: index + 1
    }));

    res.json(leaderboard);
  } catch (error) {
    console.error('GetLeaderboard error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Update test scores
exports.updateTestScores = async (req, res) => {
  try {
    const userId = req.user.id;
    const { aptitude_score, coding_score, interview_score } = req.body;

    // Get student id
    const [students] = await db.query('SELECT id FROM students WHERE user_id = ?', [userId]);
    if (students.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const studentId = students[0].id;

    // Check if test record exists
    const [existing] = await db.query('SELECT id FROM tests WHERE student_id = ?', [studentId]);

    if (existing.length > 0) {
      await db.query(
        'UPDATE tests SET aptitude_score = ?, coding_score = ?, interview_score = ?, test_date = CURDATE() WHERE student_id = ?',
        [aptitude_score, coding_score, interview_score, studentId]
      );
    } else {
      await db.query(
        'INSERT INTO tests (student_id, aptitude_score, coding_score, interview_score, test_date) VALUES (?, ?, ?, ?, CURDATE())',
        [studentId, aptitude_score, coding_score, interview_score]
      );
    }

    res.json({ message: 'Test scores updated successfully.' });
  } catch (error) {
    console.error('UpdateTestScores error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
