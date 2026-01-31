#!/usr/bin/env node
const { execSync } = require('child_process');

// First, ensure changes are committed
try {
  console.log('Adding changes...');
  execSync('git add .', { cwd: process.cwd(), stdio: 'inherit' });
  
  console.log('Committing changes...');
  execSync('git commit -m "Add file management features: activity logging and real-time file sync\n\n- Add logout functionality\n- Implement activity logging system\n- Add real-time file listing with metadata\n- Create /api/files and /api/logs endpoints\n- Enhance UI with user info header and logout button\n- Auto-refresh file lists every 5 seconds"', { cwd: process.cwd(), stdio: 'inherit' });
  
  console.log('Pushing branch to GitHub...');
  execSync('git push -u origin add-file-management-features', { cwd: process.cwd(), stdio: 'inherit' });
  
  console.log('Creating pull request...');
  execSync('gh pr create --base main --head add-file-management-features --title "Add file management features: activity logging and real-time file sync" --body "## Changes\n- Add logout functionality with secure session destruction\n- Implement activity logging system to track user actions\n- Add real-time file listing with metadata\n- Create /api/files and /api/logs endpoints\n- Enhance UI with user info header and logout button\n- Auto-refresh file lists every 5 seconds\n\n## Testing\nPlease test the following:\n- Login/logout functionality\n- File listing updates in real-time\n- Activity logs are created\n- User info displays correctly"', { cwd: process.cwd(), stdio: 'inherit' });
  
  console.log('✅ Pull request created successfully!');
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
