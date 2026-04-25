const db = require('../config/db');

// Get all companies (with optional filters)
exports.getAll = async (req, res) => {
  try {
    const { status, min_package, max_package, min_cgpa, location, experience_level, skills, search } = req.query;
    let query = 'SELECT c.*, u.name as posted_by FROM companies c LEFT JOIN users u ON c.created_by = u.id WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND c.hiring_status = ?';
      params.push(status);
    }

    if (min_package) {
      query += ' AND c.package_lpa >= ?';
      params.push(parseFloat(min_package));
    }

    if (max_package) {
      query += ' AND c.package_lpa <= ?';
      params.push(parseFloat(max_package));
    }

    if (min_cgpa) {
      query += ' AND c.min_cgpa <= ?';
      params.push(parseFloat(min_cgpa));
    }

    if (location) {
      query += ' AND c.location LIKE ?';
      params.push(`%${location}%`);
    }

    if (experience_level) {
      query += ' AND c.experience_level LIKE ?';
      params.push(`%${experience_level}%`);
    }

    if (skills) {
      // Filter companies where at least one of the student's skills match
      query += ' AND (';
      const skillArray = skills.split(',').map(s => s.trim().toLowerCase());
      query += skillArray.map(() => 'LOWER(c.required_skills) LIKE ?').join(' OR ');
      query += ')';
      skillArray.forEach(skill => params.push(`%${skill}%`));
    }

    if (search) {
      query += ' AND (c.name LIKE ? OR c.job_role LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY c.created_at DESC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('GetAllCompanies error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get single company
exports.getOne = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, u.name as posted_by FROM companies c 
       LEFT JOIN users u ON c.created_by = u.id 
       WHERE c.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('GetOneCompany error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Create company/job posting
exports.create = async (req, res) => {
  try {
    const { name, package_lpa, min_cgpa, required_skills, job_role, job_description, location, experience_level, benefits, hiring_status, last_date } = req.body;

    if (!name || !package_lpa) {
      return res.status(400).json({ message: 'Company name and package are required.' });
    }

    const [result] = await db.query(
      `INSERT INTO companies (name, package_lpa, min_cgpa, required_skills, job_role, job_description, location, experience_level, benefits, hiring_status, last_date, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, package_lpa, min_cgpa || 0, required_skills || '', job_role || '', job_description || '', location || 'Remote', experience_level || 'Entry Level', benefits || '', hiring_status || 'Active', last_date || null, req.user.id]
    );

    res.status(201).json({ message: 'Company/job posted successfully.', id: result.insertId });
  } catch (error) {
    console.error('CreateCompany error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Update company
exports.update = async (req, res) => {
  try {
    const { name, package_lpa, min_cgpa, required_skills, job_role, job_description, location, experience_level, benefits, hiring_status, last_date } = req.body;

    await db.query(
      `UPDATE companies SET name = ?, package_lpa = ?, min_cgpa = ?, required_skills = ?, 
       job_role = ?, job_description = ?, location = ?, experience_level = ?, benefits = ?, hiring_status = ?, last_date = ?
       WHERE id = ?`,
      [name, package_lpa, min_cgpa, required_skills, job_role, job_description, location, experience_level, benefits, hiring_status, last_date, req.params.id]
    );

    res.json({ message: 'Company updated successfully.' });
  } catch (error) {
    console.error('UpdateCompany error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Delete company
exports.remove = async (req, res) => {
  try {
    await db.query('DELETE FROM companies WHERE id = ?', [req.params.id]);
    res.json({ message: 'Company deleted successfully.' });
  } catch (error) {
    console.error('DeleteCompany error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get hiring companies (active ones for student view)
exports.getHiring = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, u.name as posted_by,
       (SELECT COUNT(*) FROM applications a WHERE a.company_id = c.id) as application_count
       FROM companies c 
       LEFT JOIN users u ON c.created_by = u.id 
       WHERE c.hiring_status = 'Active'
       ORDER BY c.package_lpa DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('GetHiring error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
