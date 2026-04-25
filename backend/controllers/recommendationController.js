const db = require('../config/db');

exports.getRecommendations = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    const [students] = await db.query(
      `SELECT s.*, t.aptitude_score, t.coding_score, t.interview_score
       FROM students s LEFT JOIN tests t ON s.id = t.student_id WHERE s.user_id = ?`, [userId]
    );
    if (students.length === 0) return res.status(404).json({ message: 'Student not found.' });
    const student = students[0];

    const [companies] = await db.query("SELECT * FROM companies WHERE hiring_status = 'Active'");
    const studentSkills = (student.skills || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);

    const recommendations = companies.map(company => {
      let score = 0;
      // CGPA check
      if (student.cgpa >= company.min_cgpa) score += 25;
      else score += Math.max(0, 25 - (company.min_cgpa - student.cgpa) * 10);

      // Skill match
      const reqSkills = (company.required_skills || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
      let matchCount = 0;
      reqSkills.forEach(skill => {
        if (studentSkills.some(s => s.includes(skill) || skill.includes(s))) matchCount++;
      });
      const skillScore = reqSkills.length > 0 ? (matchCount / reqSkills.length) * 35 : 17;
      score += skillScore;

      // Category bonuses
      if (student.os_marks > 80 && company.name.match(/Microsoft|IBM|Oracle/i)) score += 15;
      if (student.dsa_marks > 80 && company.name.match(/Google|Amazon|Facebook|Meta|Flipkart|Adobe/i)) score += 15;
      if (student.cgpa > 8 && company.package_lpa >= 20) score += 10;
      if (student.dbms_marks > 80 && company.required_skills.toLowerCase().includes('sql')) score += 5;

      return {
        ...company,
        match_score: Math.min(100, Math.round(score)),
        eligible: student.cgpa >= company.min_cgpa,
        matched_skills: matchCount,
        total_required: reqSkills.length
      };
    });

    recommendations.sort((a, b) => b.match_score - a.match_score);
    res.json(recommendations);
  } catch (error) {
    console.error('Recommendation error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
