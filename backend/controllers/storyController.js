const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT st.*, u.name as student_name, s.branch, s.cgpa
       FROM stories st JOIN students s ON st.student_id = s.id
       JOIN users u ON s.user_id = u.id ORDER BY st.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.getOne = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT st.*, u.name as student_name, s.branch, s.cgpa, s.skills
       FROM stories st JOIN students s ON st.student_id = s.id
       JOIN users u ON s.user_id = u.id WHERE st.id = ?`, [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Story not found.' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.create = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, company_name, package_lpa, description, tips, tags } = req.body;
    if (!title || !company_name || !package_lpa || !description) {
      return res.status(400).json({ message: 'Title, company, package, and description are required.' });
    }
    const [students] = await db.query('SELECT id FROM students WHERE user_id = ?', [userId]);
    if (students.length === 0) return res.status(404).json({ message: 'Student profile not found.' });

    const [result] = await db.query(
      `INSERT INTO stories (student_id, title, company_name, package_lpa, description, tips, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [students[0].id, title, company_name, package_lpa, description, tips || '', tags || '']
    );
    res.status(201).json({ message: 'Story published successfully.', id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.remove = async (req, res) => {
  try {
    await db.query('DELETE FROM stories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Story deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
