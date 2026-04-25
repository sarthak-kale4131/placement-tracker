-- =============================================
-- AI-Powered Student Placement Tracker
-- Database Schema + Seed Data
-- =============================================

CREATE DATABASE IF NOT EXISTS placement_tracker;
USE placement_tracker;

-- =============================================
-- TABLES
-- =============================================

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'recruiter', 'admin') NOT NULL DEFAULT 'student',
  avatar_url VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  cgpa DECIMAL(3,1) DEFAULT 0.0,
  branch VARCHAR(100) DEFAULT '',
  skills TEXT,
  os_marks INT DEFAULT 0,
  dbms_marks INT DEFAULT 0,
  dsa_marks INT DEFAULT 0,
  risk_level ENUM('Low Risk', 'Medium Risk', 'High Risk') DEFAULT 'Low Risk',
  placement_status ENUM('Not Placed', 'Placed', 'In Process') DEFAULT 'Not Placed',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS recruiters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  company_name VARCHAR(200) DEFAULT '',
  designation VARCHAR(200) DEFAULT '',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  package_lpa DECIMAL(5,1) NOT NULL,
  min_cgpa DECIMAL(3,1) DEFAULT 0.0,
  required_skills TEXT,
  job_role VARCHAR(200) DEFAULT '',
  job_description TEXT,
  location VARCHAR(200) DEFAULT 'Remote',
  experience_level VARCHAR(100) DEFAULT 'Entry Level',
  benefits TEXT,
  hiring_status ENUM('Active', 'Closed', 'Upcoming') DEFAULT 'Active',
  last_date DATE DEFAULT NULL,
  created_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  company_id INT NOT NULL,
  status ENUM('Pending', 'Shortlisted', 'Rejected', 'Accepted') DEFAULT 'Pending',
  score DECIMAL(5,1) DEFAULT 0.0,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_application (student_id, company_id)
);

CREATE TABLE IF NOT EXISTS tests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  aptitude_score INT DEFAULT 0,
  coding_score INT DEFAULT 0,
  interview_score INT DEFAULT 0,
  test_date DATE DEFAULT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS stories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  company_name VARCHAR(200) NOT NULL,
  package_lpa DECIMAL(5,1) NOT NULL,
  description TEXT NOT NULL,
  tips TEXT,
  tags TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- Historical placement data for analytics graphs
CREATE TABLE IF NOT EXISTS placement_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  year INT NOT NULL,
  total_students INT DEFAULT 0,
  placed_students INT DEFAULT 0,
  avg_package DECIMAL(5,1) DEFAULT 0.0,
  highest_package DECIMAL(5,1) DEFAULT 0.0,
  top_recruiter VARCHAR(200) DEFAULT '',
  offers_count INT DEFAULT 0
);

-- =============================================
-- SEED DATA
-- =============================================

-- Admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('Admin TPO', 'admin@college.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'admin');

-- Student users (password: student123)
INSERT INTO users (name, email, password, role) VALUES
('Arjun Sharma', 'arjun@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Priya Patel', 'priya@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Rahul Kumar', 'rahul@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Sneha Gupta', 'sneha@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Vikram Singh', 'vikram@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Ananya Reddy', 'ananya@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Karthik Nair', 'karthik@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Meera Joshi', 'meera@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Aditya Deshmukh', 'aditya@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student'),
('Riya Mehta', 'riya@student.edu', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'student');

-- Recruiter users (password: recruiter123)
INSERT INTO users (name, email, password, role) VALUES
('Deepak Verma', 'deepak@google.com', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'recruiter'),
('Sanjay Iyer', 'sanjay@amazon.com', '$2a$10$8KzQ1RqXfKxK3Z5KQe5YXeKz9mN7E8sE3T4Q5Y6W7V8U9R0P1O2N3', 'recruiter');

-- Student profiles
INSERT INTO students (user_id, cgpa, branch, skills, os_marks, dbms_marks, dsa_marks, risk_level, placement_status) VALUES
(2, 9.2, 'Computer Science', 'Python,Java,React,Machine Learning,DSA', 88, 90, 95, 'Low Risk', 'Placed'),
(3, 8.5, 'Computer Science', 'JavaScript,Node.js,MongoDB,React', 75, 82, 85, 'Low Risk', 'Placed'),
(4, 7.1, 'Information Technology', 'C++,Python,SQL', 65, 70, 60, 'Medium Risk', 'In Process'),
(5, 8.8, 'Computer Science', 'Java,Spring Boot,Microservices,AWS', 82, 88, 90, 'Low Risk', 'Placed'),
(6, 6.2, 'Electronics', 'C,Embedded Systems,VHDL', 50, 45, 40, 'High Risk', 'Not Placed'),
(7, 9.5, 'Computer Science', 'Python,TensorFlow,Deep Learning,NLP,React', 92, 95, 98, 'Low Risk', 'Placed'),
(8, 7.8, 'Information Technology', 'JavaScript,Angular,Firebase', 70, 72, 75, 'Low Risk', 'In Process'),
(9, 5.8, 'Mechanical', 'AutoCAD,MATLAB', 40, 38, 35, 'High Risk', 'Not Placed'),
(10, 8.1, 'Computer Science', 'Python,Django,PostgreSQL,Docker', 78, 80, 82, 'Low Risk', 'In Process'),
(11, 7.5, 'Computer Science', 'React,TypeScript,GraphQL,Node.js', 73, 76, 78, 'Low Risk', 'Not Placed');

-- Recruiter profiles
INSERT INTO recruiters (user_id, company_name, designation) VALUES
(12, 'Google', 'HR Manager'),
(13, 'Amazon', 'Technical Recruiter');

-- Companies
INSERT INTO companies (name, package_lpa, min_cgpa, required_skills, job_role, job_description, location, experience_level, benefits, hiring_status, last_date, created_by) VALUES
('Google', 35.0, 8.5, 'Python,Machine Learning,DSA,React', 'Software Engineer', 'Join Google as an SDE working on Search and AI products. Strong problem-solving and coding skills required.', 'Mountain View, USA', 'Mid-Senior Level', 'Health Insurance,Stock Options,Free Meals,Gym Membership,Unlimited PTO', 'Active', '2026-06-15', 12),
('Amazon', 32.0, 8.0, 'Java,AWS,Microservices,DSA', 'SDE-1', 'Build scalable distributed systems at Amazon. Requires strong DSA and system design skills.', 'Bangalore, India', 'Entry-Mid Level', 'Health Insurance,Stock Options,Relocation,Performance Bonus', 'Active', '2026-05-30', 13),
('Microsoft', 28.0, 8.0, 'C++,Python,Azure,DSA', 'Software Engineer', 'Work on Azure cloud platform. Strong fundamentals in OS and networking required.', 'Hyderabad, India', 'Mid Level', 'Health Insurance,Stock Options,Relocation,Training Allowance', 'Active', '2026-06-01', NULL),
('TCS', 7.0, 6.0, 'Java,SQL,Communication', 'Systems Engineer', 'Join TCS Digital as a systems engineer. Training provided.', 'Pune, India', 'Entry Level', 'Comprehensive Training,Health Insurance,Growth Opportunities', 'Active', '2026-07-01', NULL),
('Infosys', 8.5, 6.5, 'Java,Python,SQL', 'Software Engineer', 'Infosys Power Programmer role. Competitive coding skills preferred.', 'Bangalore, India', 'Entry Level', 'Training,Health Insurance,Performance Incentives,Career Growth', 'Active', '2026-06-20', NULL),
('Flipkart', 25.0, 7.5, 'Java,React,DSA,System Design', 'SDE-1', 'Build India\'s largest e-commerce platform. Full-stack development role.', 'Bangalore, India', 'Entry-Mid Level', 'Stock Options,Health Insurance,Free Meals,Relocation', 'Active', '2026-05-25', NULL),
('Wipro', 5.5, 5.5, 'Java,SQL,Testing', 'Project Engineer', 'Entry level engineering role with structured training program.', 'Mumbai, India', 'Entry Level', 'Comprehensive Training,Health Insurance,Job Security', 'Closed', '2026-04-01', NULL),
('Adobe', 30.0, 8.5, 'JavaScript,React,Node.js,DSA', 'Member of Technical Staff', 'Work on Creative Cloud products. Strong frontend and system design skills needed.', 'Noida, India', 'Mid-Senior Level', 'Stock Options,Health Insurance,Free Fitness,Unlimited Snacks', 'Upcoming', '2026-07-15', NULL);

-- Test scores
INSERT INTO tests (student_id, aptitude_score, coding_score, interview_score, test_date) VALUES
(1, 92, 95, 90, '2026-03-15'),
(2, 80, 85, 78, '2026-03-15'),
(3, 60, 55, 50, '2026-03-15'),
(4, 85, 88, 82, '2026-03-15'),
(5, 40, 35, 30, '2026-03-15'),
(6, 95, 98, 95, '2026-03-15'),
(7, 68, 70, 65, '2026-03-15'),
(8, 35, 30, 25, '2026-03-15'),
(9, 78, 80, 75, '2026-03-15'),
(10, 72, 74, 70, '2026-03-15');

-- Applications
INSERT INTO applications (student_id, company_id, status, score) VALUES
(1, 1, 'Accepted', 95.0),
(1, 2, 'Shortlisted', 90.0),
(2, 2, 'Accepted', 85.0),
(2, 6, 'Pending', 80.0),
(3, 4, 'Pending', 55.0),
(4, 2, 'Shortlisted', 88.0),
(4, 3, 'Pending', 82.0),
(6, 1, 'Accepted', 98.0),
(7, 5, 'Pending', 70.0),
(9, 3, 'Pending', 78.0),
(10, 6, 'Pending', 75.0);

-- Success stories (blog-style)
INSERT INTO stories (student_id, title, company_name, package_lpa, description, tips, tags) VALUES
(1, 'My Journey to Google - From Small Town to Mountain View', 'Google', 35.0,
'I never imagined I would end up at Google. Coming from a small town in Rajasthan, I started coding in my 2nd year with basic Python. The journey was tough - I solved over 500 DSA problems on LeetCode, built 3 major projects including a recommendation engine, and failed 4 interviews before finally cracking Google.\n\nThe interview process had 5 rounds: Online Assessment (2 coding problems), Phone Screen (1 medium LC problem + behavioral), 2 Technical Interviews (System Design + Coding), and a Hiring Committee review.\n\nMy biggest takeaway: consistency beats talent. I studied 4 hours daily for 8 months straight. No shortcuts.',
'1. Start DSA early - at least 6 months before placements\n2. Build real projects, not tutorial copies\n3. Practice mock interviews with friends\n4. Focus on communication during interviews\n5. Never give up after rejections', 'DSA,Google,FAANG,Persistence'),

(2, 'Landing Amazon SDE-1: A Complete Preparation Guide', 'Amazon', 32.0,
'After getting rejected from 3 companies, I was devastated. But I analyzed my weaknesses - my system design knowledge was lacking. I spent 2 months deep-diving into distributed systems, microservices, and AWS.\n\nAmazon\'s process: Online Assessment (3 problems + work simulation), 4 Interview Loops covering Leadership Principles, Coding, System Design, and Bar Raiser. The key to Amazon is understanding their Leadership Principles - every answer should be framed using the STAR method.\n\nI got a 32 LPA offer and couldn\'t believe it. Hard work pays off.',
'1. Master Amazon Leadership Principles\n2. Use STAR method for behavioral questions\n3. Study system design from Designing Data-Intensive Applications\n4. Practice on LeetCode Amazon tagged problems\n5. Stay calm during the bar raiser round', 'Amazon,System Design,Leadership,AWS'),

(4, 'How I Got Into Flipkart as a Full-Stack Developer', 'Flipkart', 25.0,
'My journey to Flipkart started with a hackathon. I built a real-time inventory management system in 24 hours, which caught the attention of their recruiting team. They invited me for an off-campus drive.\n\nThe process: Coding Round (3 problems in 90 mins), Machine Coding Round (build a mini-app in 2 hours), 2 Technical Interviews, and HR. The machine coding round was the game-changer - most candidates focus only on DSA but Flipkart values practical coding skills.\n\nTip: Build projects that solve real problems. My GitHub portfolio made a huge difference.',
'1. Participate in hackathons\n2. Build a strong GitHub portfolio\n3. Practice machine coding rounds\n4. Learn system design basics\n5. Understand e-commerce domain basics', 'Flipkart,Full-Stack,Hackathon,Portfolio'),

(6, 'From 500+ LeetCode Problems to Google L4 - My Story', 'Google', 35.0,
'I was obsessed with competitive programming from day one. By the end of 3rd year, I had solved 500+ problems on LeetCode, 200+ on Codeforces, and participated in 15+ contests. My rating on Codeforces was Expert (1600+).\n\nGoogle\'s interview was challenging but fair. 2 coding rounds with hard problems, 1 system design round where I designed Google Maps routing, and a Googleyness round. The key is to think out loud and communicate your approach clearly.\n\nI got an L4 offer at 35 LPA. The preparation took 2 years but was worth every minute.',
'1. Competitive programming is the best preparation\n2. Aim for 500+ problems minimum\n3. Learn to think out loud during interviews\n4. System design matters even for SDE roles\n5. Practice under time pressure', 'Google,Competitive Programming,LeetCode,L4');

-- Historical placement data (previous years)
INSERT INTO placement_history (year, total_students, placed_students, avg_package, highest_package, top_recruiter, offers_count) VALUES
(2020, 420, 310, 6.2, 22.0, 'Microsoft', 340),
(2021, 450, 340, 7.5, 28.0, 'Amazon', 380),
(2022, 480, 370, 8.8, 32.0, 'Google', 420),
(2023, 500, 400, 9.5, 35.0, 'Google', 460),
(2024, 520, 420, 10.2, 42.0, 'Google', 490),
(2025, 540, 440, 11.0, 45.0, 'Amazon', 510);
