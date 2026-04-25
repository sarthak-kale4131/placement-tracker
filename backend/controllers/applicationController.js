const db = require('../config/db');

// Apply to a company
exports.apply = async (req, res) => {
  try {
    const userId = req.user.id;
    const { company_id } = req.body;

    if (!company_id) {
      return res.status(400).json({ message: 'Company ID is required.' });
    }

    // Get student id
    const [students] = await db.query('SELECT id, cgpa, skills FROM students WHERE user_id = ?', [userId]);
    if (students.length === 0) {
      return res.status(404).json({ message: 'Student profile not found.' });
    }

    const student = students[0];

    // Check if already applied
    const [existing] = await db.query(
      'SELECT id FROM applications WHERE student_id = ? AND company_id = ?',
      [student.id, company_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Already applied to this company.' });
    }

    // Get company details for score calculation
    const [companies] = await db.query('SELECT * FROM companies WHERE id = ?', [company_id]);
    if (companies.length === 0) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    const company = companies[0];

    // Check eligibility
    if (student.cgpa < company.min_cgpa) {
      return res.status(400).json({ message: `Minimum CGPA of ${company.min_cgpa} required. Your CGPA: ${student.cgpa}` });
    }

    // Calculate match score
    const studentSkills = (student.skills || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
    const requiredSkills = (company.required_skills || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
    
    let matchCount = 0;
    requiredSkills.forEach(skill => {
      if (studentSkills.some(s => s.includes(skill) || skill.includes(s))) {
        matchCount++;
      }
    });
    
    const skillScore = requiredSkills.length > 0 ? (matchCount / requiredSkills.length) * 50 : 25;
    const cgpaScore = (student.cgpa / 10) * 50;
    const totalScore = Math.round(skillScore + cgpaScore);

    // Create application
    await db.query(
      'INSERT INTO applications (student_id, company_id, status, score) VALUES (?, ?, ?, ?)',
      [student.id, company_id, 'Pending', totalScore]
    );

    res.status(201).json({ message: 'Application submitted successfully.', score: totalScore });
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get student applications
exports.getMyApplications = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.query(
      `SELECT a.*, c.name as company_name, c.package_lpa, c.job_role, c.hiring_status
       FROM applications a
       JOIN students s ON a.student_id = s.id
       JOIN companies c ON a.company_id = c.id
       WHERE s.user_id = ?
       ORDER BY a.applied_at DESC`,
      [userId]
    );

    res.json(rows);
  } catch (error) {
    console.error('GetMyApplications error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get applications for a company (recruiter)
exports.getCompanyApplications = async (req, res) => {
  try {
    const { company_id } = req.params;

    const [rows] = await db.query(
      `SELECT a.*, u.name as student_name, u.email as student_email,
       s.cgpa, s.branch, s.skills, s.placement_status,
       t.aptitude_score, t.coding_score, t.interview_score
       FROM applications a
       JOIN students s ON a.student_id = s.id
       JOIN users u ON s.user_id = u.id
       LEFT JOIN tests t ON s.id = t.student_id
       WHERE a.company_id = ?
       ORDER BY a.score DESC`,
      [company_id]
    );

    res.json(rows);
  } catch (error) {
    console.error('GetCompanyApplications error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Update application status (recruiter/admin)
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Shortlisted', 'Rejected', 'Accepted'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    await db.query('UPDATE applications SET status = ? WHERE id = ?', [status, id]);

    // If accepted, update student placement status
    if (status === 'Accepted') {
      const [apps] = await db.query('SELECT student_id FROM applications WHERE id = ?', [id]);
      if (apps.length > 0) {
        await db.query('UPDATE students SET placement_status = ? WHERE id = ?', ['Placed', apps[0].student_id]);
      }
    }

    res.json({ message: `Application ${status.toLowerCase()} successfully.` });
  } catch (error) {
    console.error('UpdateStatus error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get all applications for recruiter's companies
exports.getRecruiterApplications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { company_id, status, search } = req.query;

    let query = `SELECT a.*, u.name as student_name, u.email as student_email,
       s.cgpa, s.branch, s.skills, s.placement_status,
       t.aptitude_score, t.coding_score, t.interview_score,
       c.name as company_name, c.package_lpa
       FROM applications a
       JOIN students s ON a.student_id = s.id
       JOIN users u ON s.user_id = u.id
       LEFT JOIN tests t ON s.id = t.student_id
       JOIN companies c ON a.company_id = c.id
       WHERE c.created_by = ?`;
    
    const params = [userId];

    if (company_id) {
      query += ' AND c.id = ?';
      params.push(company_id);
    }

    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (u.name LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY a.score DESC, a.applied_at DESC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('GetRecruiterApplications error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
