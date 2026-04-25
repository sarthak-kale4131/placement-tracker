const db = require('../config/db');

// Get at-risk students
exports.getAtRisk = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, u.name, u.email, t.aptitude_score, t.coding_score, t.interview_score,
       (s.cgpa * 10 + COALESCE(t.aptitude_score,0) + COALESCE(t.coding_score,0) + COALESCE(t.interview_score,0)) as total_score
       FROM students s JOIN users u ON s.user_id = u.id
       LEFT JOIN tests t ON s.id = t.student_id
       WHERE s.risk_level = 'High Risk' OR 
       (s.cgpa * 10 + COALESCE(t.aptitude_score,0) + COALESCE(t.coding_score,0) + COALESCE(t.interview_score,0)) < 150
       ORDER BY total_score ASC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get analytics dashboard data
exports.getAnalytics = async (req, res) => {
  try {
    const [totalStudents] = await db.query('SELECT COUNT(*) as count FROM students');
    const [placedStudents] = await db.query("SELECT COUNT(*) as count FROM students WHERE placement_status = 'Placed'");
    const [inProcess] = await db.query("SELECT COUNT(*) as count FROM students WHERE placement_status = 'In Process'");
    const [avgPackage] = await db.query(
      `SELECT AVG(c.package_lpa) as avg_pkg FROM applications a 
       JOIN companies c ON a.company_id = c.id WHERE a.status = 'Accepted'`
    );
    const [highRisk] = await db.query("SELECT COUNT(*) as count FROM students WHERE risk_level = 'High Risk'");
    const [totalCompanies] = await db.query('SELECT COUNT(*) as count FROM companies');
    const [activeCompanies] = await db.query("SELECT COUNT(*) as count FROM companies WHERE hiring_status = 'Active'");
    const [totalApplications] = await db.query('SELECT COUNT(*) as count FROM applications');

    // Branch-wise placement
    const [branchWise] = await db.query(
      `SELECT branch, COUNT(*) as total,
       SUM(CASE WHEN placement_status = 'Placed' THEN 1 ELSE 0 END) as placed
       FROM students GROUP BY branch`
    );

    // Company-wise hiring
    const [companyHiring] = await db.query(
      `SELECT c.name, COUNT(a.id) as applications,
       SUM(CASE WHEN a.status = 'Accepted' THEN 1 ELSE 0 END) as accepted
       FROM companies c LEFT JOIN applications a ON c.id = a.company_id
       GROUP BY c.id, c.name ORDER BY applications DESC`
    );

    // Historical data
    const [history] = await db.query('SELECT * FROM placement_history ORDER BY year ASC');

    res.json({
      overview: {
        totalStudents: totalStudents[0].count,
        placedStudents: placedStudents[0].count,
        inProcess: inProcess[0].count,
        avgPackage: avgPackage[0].avg_pkg || 0,
        highRisk: highRisk[0].count,
        totalCompanies: totalCompanies[0].count,
        activeCompanies: activeCompanies[0].count,
        totalApplications: totalApplications[0].count,
        placementRate: totalStudents[0].count > 0
          ? Math.round((placedStudents[0].count / totalStudents[0].count) * 100) : 0
      },
      branchWise,
      companyHiring,
      history
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// Manage users
exports.getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
