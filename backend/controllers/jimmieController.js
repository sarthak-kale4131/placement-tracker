const db = require('../config/db');

// Detect intent from user text
function detectIntent(text) {
  const lower = text.toLowerCase();
  const intents = [
    { intent: 'get_companies', keywords: ['companies', 'recruiting', 'hiring', 'jobs', 'openings', 'vacancies'] },
    { intent: 'get_high_package', keywords: ['package', 'salary', 'lpa', 'offer', 'pays', 'compensation', 'ctc'] },
    { intent: 'eligibility_check', keywords: ['eligible', 'qualify', 'can i apply', 'am i eligible', 'eligibility'] },
    { intent: 'recommendation', keywords: ['recommend', 'suggest', 'best for me', 'which company', 'suitable'] },
    { intent: 'at_risk', keywords: ['at risk', 'danger', 'failing', 'struggling', 'risk', 'weak'] },
    { intent: 'rankings', keywords: ['top', 'rank', 'leaderboard', 'best students', 'toppers'] },
    { intent: 'placement_stats', keywords: ['placement rate', 'statistics', 'stats', 'analytics', 'how many placed'] },
    { intent: 'stories', keywords: ['stories', 'success', 'experience', 'blog', 'journey'] },
    { intent: 'help', keywords: ['help', 'what can you do', 'commands', 'options'] },
  ];

  for (const item of intents) {
    if (item.keywords.some(kw => lower.includes(kw))) {
      // Extract company name if mentioned
      const companyName = extractCompanyName(lower);
      return { intent: item.intent, entity: companyName };
    }
  }
  return { intent: 'unknown', entity: null };
}

function extractCompanyName(text) {
  const companies = ['google', 'amazon', 'microsoft', 'tcs', 'infosys', 'flipkart', 'wipro', 'adobe', 'meta', 'facebook'];
  for (const c of companies) {
    if (text.includes(c)) return c;
  }
  return null;
}

// Process Jimmie query
exports.processQuery = async (req, res) => {
  try {
    const { text, userId } = req.body;
    if (!text) return res.status(400).json({ message: 'Text query is required.' });

    const { intent, entity } = detectIntent(text);
    let response = '';
    let data = null;

    switch (intent) {
      case 'get_companies': {
        const [rows] = await db.query("SELECT name, package_lpa, job_role, hiring_status FROM companies WHERE hiring_status = 'Active'");
        data = rows;
        if (rows.length === 0) {
          response = 'There are no companies actively recruiting right now.';
        } else {
          const names = rows.map(r => `${r.name} (${r.package_lpa} LPA - ${r.job_role})`).join(', ');
          response = `Currently ${rows.length} companies are actively hiring: ${names}.`;
        }
        break;
      }
      case 'get_high_package': {
        if (entity) {
          const [rows] = await db.query('SELECT name, package_lpa, job_role FROM companies WHERE LOWER(name) = ?', [entity]);
          if (rows.length > 0) {
            response = `${rows[0].name} is offering ${rows[0].package_lpa} LPA for ${rows[0].job_role} roles.`;
            data = rows[0];
          } else {
            response = `I couldn't find information about ${entity}.`;
          }
        } else {
          const [rows] = await db.query('SELECT name, package_lpa, job_role FROM companies ORDER BY package_lpa DESC LIMIT 5');
          data = rows;
          const list = rows.map(r => `${r.name} at ${r.package_lpa} LPA`).join(', ');
          response = `Top packages: ${list}.`;
        }
        break;
      }
      case 'eligibility_check': {
        if (!userId) { response = 'Please log in so I can check your eligibility.'; break; }
        const [students] = await db.query('SELECT * FROM students WHERE user_id = ?', [userId]);
        if (students.length === 0) { response = 'I could not find your student profile.'; break; }
        const student = students[0];
        let query = "SELECT * FROM companies WHERE hiring_status = 'Active'";
        const params = [];
        if (entity) { query += ' AND LOWER(name) = ?'; params.push(entity); }
        const [companies] = await db.query(query, params);
        const eligible = companies.filter(c => student.cgpa >= c.min_cgpa);
        const notEligible = companies.filter(c => student.cgpa < c.min_cgpa);
        if (entity && companies.length > 0) {
          if (eligible.length > 0) {
            response = `Yes! You are eligible for ${eligible[0].name}. Your CGPA ${student.cgpa} meets the minimum requirement of ${eligible[0].min_cgpa}.`;
          } else {
            response = `Unfortunately, you need a minimum CGPA of ${companies[0].min_cgpa} for ${companies[0].name}. Your current CGPA is ${student.cgpa}.`;
          }
        } else {
          const names = eligible.map(c => c.name).join(', ');
          response = `Based on your CGPA of ${student.cgpa}, you are eligible for: ${names || 'no companies currently'}.`;
        }
        data = { eligible: eligible.length, total: companies.length };
        break;
      }
      case 'recommendation': {
        if (!userId) { response = 'Please log in for personalized recommendations.'; break; }
        const [students] = await db.query('SELECT * FROM students WHERE user_id = ?', [userId]);
        if (students.length === 0) { response = 'Student profile not found.'; break; }
        const student = students[0];
        const [companies] = await db.query("SELECT * FROM companies WHERE hiring_status = 'Active'");
        const studentSkills = (student.skills || '').toLowerCase().split(',').map(s => s.trim());
        const recs = companies.map(c => {
          const reqSkills = (c.required_skills || '').toLowerCase().split(',').map(s => s.trim());
          let matchCount = 0;
          reqSkills.forEach(sk => { if (studentSkills.some(s => s.includes(sk) || sk.includes(s))) matchCount++; });
          let score = (student.cgpa >= c.min_cgpa ? 30 : 0) + (reqSkills.length > 0 ? (matchCount / reqSkills.length) * 40 : 20);
          if (student.dsa_marks > 80 && c.package_lpa >= 20) score += 15;
          if (student.os_marks > 80) score += 5;
          return { name: c.name, score: Math.min(100, Math.round(score)), package_lpa: c.package_lpa };
        }).sort((a, b) => b.score - a.score).slice(0, 5);
        data = recs;
        const list = recs.map(r => `${r.name} (${r.score}% match)`).join(', ');
        response = `Based on your profile, I recommend: ${list}.`;
        if (student.dsa_marks > 80) response += ' Your strong DSA skills make you a great fit for product companies.';
        if (student.os_marks > 80) response += ' Your OS knowledge is excellent for systems roles.';
        break;
      }
      case 'at_risk': {
        const [rows] = await db.query(
          `SELECT u.name, s.cgpa, s.risk_level FROM students s JOIN users u ON s.user_id = u.id
           WHERE s.risk_level = 'High Risk' ORDER BY s.cgpa ASC`
        );
        data = rows;
        if (rows.length === 0) { response = 'Great news! No students are currently at high risk.'; }
        else {
          const names = rows.map(r => `${r.name} (CGPA: ${r.cgpa})`).join(', ');
          response = `${rows.length} students are at high risk: ${names}. They need immediate attention and mentoring.`;
        }
        break;
      }
      case 'rankings': {
        const [rows] = await db.query(
          `SELECT u.name, s.cgpa, (s.cgpa*10 + COALESCE(t.aptitude_score,0) + COALESCE(t.coding_score,0) + COALESCE(t.interview_score,0)) as total
           FROM students s JOIN users u ON s.user_id = u.id LEFT JOIN tests t ON s.id = t.student_id
           ORDER BY total DESC LIMIT 5`
        );
        data = rows;
        const list = rows.map((r, i) => `#${i + 1} ${r.name} (Score: ${r.total})`).join(', ');
        response = `Top 5 students: ${list}.`;
        break;
      }
      case 'placement_stats': {
        const [total] = await db.query('SELECT COUNT(*) as c FROM students');
        const [placed] = await db.query("SELECT COUNT(*) as c FROM students WHERE placement_status = 'Placed'");
        const rate = total[0].c > 0 ? Math.round((placed[0].c / total[0].c) * 100) : 0;
        response = `Current placement rate is ${rate}%. ${placed[0].c} out of ${total[0].c} students have been placed.`;
        data = { total: total[0].c, placed: placed[0].c, rate };
        break;
      }
      case 'stories': {
        const [rows] = await db.query(
          `SELECT st.title, st.company_name, st.package_lpa, u.name FROM stories st
           JOIN students s ON st.student_id = s.id JOIN users u ON s.user_id = u.id
           ORDER BY st.package_lpa DESC LIMIT 5`
        );
        data = rows;
        if (rows.length === 0) { response = 'No success stories posted yet.'; }
        else {
          const list = rows.map(r => `${r.name} at ${r.company_name} (${r.package_lpa} LPA)`).join(', ');
          response = `Top success stories: ${list}. Check the Stories page for full details and tips!`;
        }
        break;
      }
      case 'help':
        response = 'I can help you with: checking which companies are hiring, finding package details, checking your eligibility, getting personalized recommendations, viewing rankings, seeing at-risk students, placement statistics, and success stories. Just ask me naturally!';
        break;
      default:
        response = "I'm not sure I understood that. Try asking about companies, packages, eligibility, recommendations, rankings, or placement stats. Say 'help' for all options.";
    }

    res.json({ intent, entity, response, data });
  } catch (error) {
    console.error('Jimmie error:', error);
    res.status(500).json({ message: 'Server error processing your query.' });
  }
};
