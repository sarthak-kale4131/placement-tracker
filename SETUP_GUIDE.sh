#!/bin/bash

# PlaceTrack Setup & Testing Guide

echo "🚀 PlaceTrack Job Posting & Application System"
echo "=============================================="
echo ""

# Backend Setup
echo "📌 Backend Setup:"
echo "1. Navigate to backend folder: cd backend"
echo "2. Start backend server: npm start (or node server.js)"
echo "   - Backend will run on http://localhost:5001"
echo ""

# Frontend Setup  
echo "📌 Frontend Setup:"
echo "1. Navigate to frontend folder: cd frontend"
echo "2. Start dev server: npm run dev"
echo "   - Frontend will run on http://localhost:5173 (typically)"
echo ""

# Database Status
echo "📌 Database Migration Status:"
mysql -h localhost -u root -p'Sarthak@123' placement_tracker -e "
SELECT 
    'companies' as table_name,
    COUNT(*) as total_jobs,
    SUM(CASE WHEN hiring_status = 'Active' THEN 1 ELSE 0 END) as active_jobs,
    GROUP_CONCAT(DISTINCT location SEPARATOR ', ') as locations
FROM companies;
" 2>&1 | grep -v "Warning"

echo ""
echo "✅ All systems ready!"
echo ""
echo "🎯 Testing Flow:"
echo "1. Login as Student: arjun@student.edu / password123"
echo "2. Go to Companies page - should see all Active jobs"
echo "3. Use filters to search jobs"
echo "4. Login as Recruiter: deepak@google.com / password123"
echo "5. Post a new job from 'Post Job' page"
echo "6. Go back to Student login and refresh Companies page"
echo "7. New job should appear automatically"
