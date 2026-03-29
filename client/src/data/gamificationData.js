// All badge, level, and XP definitions for the gamified platform

export const LEVEL_TITLES = [
  'Script Kiddie', 'Apprentice', 'Analyst', 'Defender', 'White Hat',
  'Specialist', 'Expert', 'Guardian', 'Sentinel', 'Cyber Knight',
  'Master', 'Elite', 'Champion', 'CISO', 'Legend'
];

export const XP_PER_LEVEL = 500;

export const getLevel = (xp) => Math.min(Math.floor(xp / XP_PER_LEVEL) + 1, LEVEL_TITLES.length);
export const getLevelTitle = (xp) => LEVEL_TITLES[getLevel(xp) - 1] || 'Legend';
export const getXPForNextLevel = (xp) => getLevel(xp) * XP_PER_LEVEL;
export const getXPProgress = (xp) => {
  const currentLevelXP = (getLevel(xp) - 1) * XP_PER_LEVEL;
  const nextLevelXP = getLevel(xp) * XP_PER_LEVEL;
  return ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;
};

export const XP_REWARDS = {
  phishing_correct: 25,
  phishing_wrong: -10,
  password_test: 15,
  password_max: 30,
  social_correct: 40,
  spot_hack: 50,
  incident_response: 60,
  lab_complete: 75,
  daily_challenge: 35,
  daily_bonus: 100,
  breach_check: 20,
  streak_7: 200,
  streak_30: 500,
  streak_100: 1000,
};

export const BADGES = [
  { id: 'first_login', name: 'Welcome Agent', icon: '🛡️', desc: 'Join the platform', category: 'general' },
  { id: 'phishing_5', name: 'Suspicious Eye', icon: '👁️', desc: 'Detect 5 phishing emails', category: 'phishing' },
  { id: 'phishing_25', name: 'Phishing Expert', icon: '🎣', desc: 'Detect 25 phishing emails', category: 'phishing' },
  { id: 'phishing_50', name: 'Unphishable', icon: '🔱', desc: 'Detect 50 phishing emails', category: 'phishing' },
  { id: 'password_10', name: 'Locksmith', icon: '🔐', desc: 'Test 10 max-strength passwords', category: 'password' },
  { id: 'password_master', name: 'Key Master', icon: '🗝️', desc: 'Create 25 strong passwords', category: 'password' },
  { id: 'social_5', name: 'Social Shield', icon: '🛡️', desc: 'Complete 5 social engineering scenarios', category: 'social' },
  { id: 'social_all', name: 'Mind Fortress', icon: '🧠', desc: 'Complete all scenarios', category: 'social' },
  { id: 'hack_10', name: 'Bug Hunter', icon: '🐛', desc: 'Complete 10 spot-the-hack challenges', category: 'hack' },
  { id: 'hack_20', name: 'Vulnerability Scanner', icon: '🔍', desc: 'Complete 20 challenges', category: 'hack' },
  { id: 'incident_5', name: 'First Responder', icon: '🚨', desc: 'Respond to 5 incidents', category: 'attack' },
  { id: 'incident_10', name: 'SOC Analyst', icon: '📡', desc: 'Respond to 10 incidents', category: 'attack' },
  { id: 'lab_1', name: 'Lab Rat', icon: '🧪', desc: 'Complete your first lab', category: 'lab' },
  { id: 'lab_all', name: 'Lab Master', icon: '⚗️', desc: 'Complete all labs', category: 'lab' },
  { id: 'breach_5', name: 'Data Detective', icon: '🕵️', desc: 'Check 5 breaches', category: 'breach' },
  { id: 'streak_7', name: 'Consistent', icon: '🔥', desc: '7-day streak', category: 'streak' },
  { id: 'streak_30', name: 'Dedicated', icon: '💎', desc: '30-day streak', category: 'streak' },
  { id: 'streak_100', name: 'Legendary', icon: '👑', desc: '100-day streak', category: 'streak' },
  { id: 'score_70', name: 'Secure', icon: '✅', desc: 'Security score 70+', category: 'score' },
  { id: 'score_90', name: 'Hardened', icon: '🏰', desc: 'Security score 90+', category: 'score' },
  { id: 'level_5', name: 'Rising Star', icon: '⭐', desc: 'Reach level 5', category: 'general' },
  { id: 'level_10', name: 'Veteran', icon: '🎖️', desc: 'Reach level 10', category: 'general' },
  { id: 'xp_1000', name: 'First Thousand', icon: '🏅', desc: 'Earn 1000 XP', category: 'general' },
  { id: 'xp_5000', name: 'XP Warrior', icon: '⚔️', desc: 'Earn 5000 XP', category: 'general' },
];

export const PHISHING_EMAILS = [
  { id: 1, from: 'security@gooogle-verify.com', fromName: 'Google Security', subject: 'Urgent: Your account has been compromised!', body: 'Dear user, we detected suspicious activity on your Google account. Click below to verify your identity immediately or your account will be suspended within 24 hours.', isPhishing: true, hints: ['Misspelled domain: "gooogle"', 'Creates urgency/fear', 'Generic greeting "Dear user"'], difficulty: 'easy' },
  { id: 2, from: 'noreply@github.com', fromName: 'GitHub', subject: 'Your repository received a new star', body: 'Hey! Your repository cyber-toolkit just received a new star from @devuser42. Keep up the great work!', isPhishing: false, hints: ['Legitimate GitHub domain', 'Normal notification content', 'No urgent action required'], difficulty: 'easy' },
  { id: 3, from: 'hr@company-benefits.net', fromName: 'HR Department', subject: 'Action Required: Update your direct deposit info', body: 'As part of our annual payroll audit, all employees must verify their banking information. Please click the link below and enter your bank account details within 48 hours to avoid payment delays.', isPhishing: true, hints: ['External domain, not company domain', 'Asks for banking details via email', 'Creates urgency with deadline'], difficulty: 'medium' },
  { id: 4, from: 'newsletter@medium.com', fromName: 'Medium Daily Digest', subject: 'Top stories for you today', body: 'Here are today\'s recommended reads based on your interests: "Building Secure APIs", "The Future of Cybersecurity", "Zero Trust Architecture Explained"', isPhishing: false, hints: ['Legitimate Medium domain', 'Standard newsletter format', 'No sensitive requests'], difficulty: 'easy' },
  { id: 5, from: 'support@paypa1.com', fromName: 'PayPal Support', subject: 'Your PayPal account is limited', body: 'We\'ve noticed unusual activity in your PayPal. Your account has been temporarily limited. Restore access now by confirming your information through our secure portal.', isPhishing: true, hints: ['Domain uses "1" instead of "l": paypa1', 'Vague "unusual activity"', 'Asks to "confirm information"'], difficulty: 'medium' },
  { id: 6, from: 'team@slack.com', fromName: 'Slack', subject: 'Alice mentioned you in #general', body: '@you Hey, can you review the PR I just submitted? The link is in the channel.', isPhishing: false, hints: ['Legitimate Slack domain', 'Normal workplace communication', 'References specific channel/person'], difficulty: 'easy' },
  { id: 7, from: 'admin@microsoft-365-security.com', fromName: 'Microsoft 365 Admin', subject: 'Password Expiry Notice - Action Required', body: 'Your Microsoft 365 password will expire in 24 hours. To avoid service disruption, update your password immediately using the secure link below. Failure to act will result in account lockout.', isPhishing: true, hints: ['Not official Microsoft domain', 'Microsoft doesn\'t send password expiry emails like this', 'Pressure tactics with "lockout" threat'], difficulty: 'hard' },
  { id: 8, from: 'ceo@yourcompany.com', fromName: 'John Smith (CEO)', subject: 'Urgent wire transfer needed', body: 'I need you to process an urgent wire transfer of $45,000 to our new vendor. I\'m in a meeting and can\'t talk. Please handle this immediately and send me the confirmation. This is confidential.', isPhishing: true, hints: ['CEO fraud / Business Email Compromise', '"Urgent" + "confidential" = red flags', 'Requests money transfer via email', 'Discourages verification ("can\'t talk")'], difficulty: 'hard' },
];

export const SOCIAL_SCENARIOS = [
  {
    id: 1, title: 'The Helpful Stranger', difficulty: 'easy',
    narrative: 'You\'re entering your office building. A person carrying a heavy box asks you to hold the door open because they "forgot their badge." They claim to work on the 3rd floor.',
    options: [
      { text: 'Hold the door open for them — they seem genuine', correct: false, explanation: 'This is a classic tailgating attack. Never let unknown people into secure areas, regardless of how genuine they seem.' },
      { text: 'Ask them to call their manager or security to let them in', correct: true, explanation: 'Correct! Always direct badge-less individuals to security. Real employees will understand the policy.' },
      { text: 'Take their name and let them in, then report later', correct: false, explanation: 'By the time you report, the attacker could have already accessed sensitive areas. Prevention is better than reporting after the fact.' },
    ]
  },
  {
    id: 2, title: 'The Tech Support Call', difficulty: 'easy',
    narrative: 'You receive a call from someone claiming to be from your company\'s IT support. They say they detected malware on your computer and need your login password to run a remote scan.',
    options: [
      { text: 'Give them your password — IT support needs it to help', correct: false, explanation: 'Legitimate IT support will NEVER ask for your password. This is a classic social engineering tactic.' },
      { text: 'Ask for their employee ID and call back through the official IT helpdesk number', correct: true, explanation: 'Perfect! Always verify through official channels. Real IT staff will understand and support this approach.' },
      { text: 'Give them a fake password to test if they\'re real', correct: false, explanation: 'Even providing fake credentials shows willingness to share passwords. The attacker may use other tactics to get the real one.' },
    ]
  },
  {
    id: 3, title: 'The USB Drive', difficulty: 'medium',
    narrative: 'You find a USB drive in the company parking lot labeled "Salary Data Q4 - Confidential." You\'re curious about what\'s on it.',
    options: [
      { text: 'Plug it into your work computer to check the contents', correct: false, explanation: 'USB drop attacks are extremely dangerous! Malicious USB drives can install malware, keyloggers, or ransomware the moment they\'re plugged in.' },
      { text: 'Turn it in to security/IT without plugging it in', correct: true, explanation: 'Correct! Never plug in unknown USB drives. Report it to security — they have isolated systems to safely examine unknown devices.' },
      { text: 'Plug it into your personal phone to check', correct: false, explanation: 'Phones can also be compromised by malicious USB devices. No device should be used to read unknown drives.' },
    ]
  },
  {
    id: 4, title: 'The LinkedIn Connection', difficulty: 'medium',
    narrative: 'A "recruiter" from a top tech company connects with you on LinkedIn. After chatting, they ask you to download their company\'s "interview preparation app" from a link they provide.',
    options: [
      { text: 'Download the app — it\'s an exciting opportunity', correct: false, explanation: 'This is a common spear phishing vector. Attackers impersonate recruiters to distribute malware via fake apps.' },
      { text: 'Verify the recruiter on the company\'s official website first, and only download from official app stores', correct: true, explanation: 'Excellent! Always verify identities independently and only download apps from official stores.' },
      { text: 'Download but scan with antivirus first', correct: false, explanation: 'Sophisticated malware may evade basic antivirus scans. The app itself could be a trojan. Better to verify the source completely.' },
    ]
  },
  {
    id: 5, title: 'The CEO\'s Urgent Request', difficulty: 'hard',
    narrative: 'You receive an email from what appears to be your CEO\'s email address. They urgently need you to purchase $2,000 in gift cards and send the codes. They say they\'re in a meeting and can\'t be disturbed.',
    options: [
      { text: 'Buy the gift cards — the CEO asked urgently', correct: false, explanation: 'This is a classic BEC (Business Email Compromise) scam. CEOs rarely if ever request gift card purchases via email.' },
      { text: 'Call the CEO directly on their known phone number to verify', correct: true, explanation: 'Perfect! Always verify unusual requests through a separate communication channel, especially involving money.' },
      { text: 'Reply to the email asking for confirmation', correct: false, explanation: 'Replying to a spoofed email just confirms your email is active. The attacker controls the reply. Use a different channel to verify.' },
    ]
  },
  {
    id: 6, title: 'The Free WiFi', difficulty: 'medium',
    narrative: 'You\'re at a coffee shop and see an open WiFi network called "FREE_COFFEESHOP_WIFI". You need to check your bank account.',
    options: [
      { text: 'Connect and check your bank — it\'s convenient', correct: false, explanation: 'Open WiFi networks can be "evil twin" attacks. Attackers can intercept all your traffic, including banking credentials.' },
      { text: 'Ask the staff for the official WiFi name and password, then use a VPN', correct: true, explanation: 'Excellent! Always verify the network name with staff and use a VPN for sensitive activities on public WiFi.' },
      { text: 'Connect but only use HTTPS websites', correct: false, explanation: 'While HTTPS helps, sophisticated attackers can use SSL stripping or other techniques. A VPN on verified networks is much safer.' },
    ]
  },
];

export const SPOT_THE_HACK_CHALLENGES = [
  {
    id: 1, title: 'SQL Injection in Login', difficulty: 'easy', category: 'Web Security',
    description: 'Examine this login form code. Find the security vulnerability.',
    code: `app.post('/login', (req, res) => {\n  const query = "SELECT * FROM users WHERE username='" + req.body.username + "' AND password='" + req.body.password + "'";\n  db.execute(query);\n});`,
    vulnerabilities: [
      { line: 2, text: 'String concatenation in SQL query', explanation: 'Direct string concatenation allows SQL injection. An attacker could input \' OR 1=1-- as username to bypass authentication. Use parameterized queries instead.' }
    ]
  },
  {
    id: 2, title: 'Exposed API Key', difficulty: 'easy', category: 'Secrets Management',
    description: 'This frontend React code has a critical security issue.',
    code: `const API_KEY = "sk_live_abc123def456";\nconst stripe = Stripe(API_KEY);\n\nfetch('/api/payment', {\n  headers: { 'Authorization': 'Bearer ' + API_KEY }\n});`,
    vulnerabilities: [
      { line: 1, text: 'Hardcoded secret API key in frontend code', explanation: 'Secret keys (sk_live_*) must NEVER be in frontend code. Anyone can view source code and steal the key. Use environment variables and server-side API calls.' }
    ]
  },
  {
    id: 3, title: 'XSS in User Profile', difficulty: 'medium', category: 'Web Security',
    description: 'This code renders a user profile. Spot the vulnerability.',
    code: `function UserProfile({ user }) {\n  return (\n    <div>\n      <h1>{user.name}</h1>\n      <div dangerouslySetInnerHTML={{__html: user.bio}} />\n      <p>Joined: {user.joinDate}</p>\n    </div>\n  );\n}`,
    vulnerabilities: [
      { line: 5, text: 'dangerouslySetInnerHTML with user input', explanation: 'Using dangerouslySetInnerHTML with user-controlled data allows XSS attacks. An attacker could set their bio to <script>stealCookies()</script>. Always sanitize HTML or use safe rendering.' }
    ]
  },
  {
    id: 4, title: 'Insecure Cookie Config', difficulty: 'medium', category: 'Authentication',
    description: 'Review this session cookie configuration.',
    code: `app.use(session({\n  secret: 'mysecret',\n  cookie: {\n    secure: false,\n    httpOnly: false,\n    sameSite: 'none'\n  }\n}));`,
    vulnerabilities: [
      { line: 2, text: 'Weak hardcoded session secret', explanation: 'Session secrets should be strong, random values stored in environment variables.' },
      { line: 4, text: 'secure: false allows cookies over HTTP', explanation: 'Session cookies should always use secure: true to prevent transmission over unencrypted HTTP.' },
      { line: 5, text: 'httpOnly: false exposes cookies to JavaScript', explanation: 'Without httpOnly, JavaScript (including XSS payloads) can read the session cookie.' }
    ]
  },
  {
    id: 5, title: 'Path Traversal', difficulty: 'hard', category: 'Server Security',
    description: 'This file download endpoint has a critical flaw.',
    code: `app.get('/download', (req, res) => {\n  const filename = req.query.file;\n  const filepath = './uploads/' + filename;\n  res.sendFile(filepath);\n});`,
    vulnerabilities: [
      { line: 2, text: 'Unsanitized file path from user input', explanation: 'An attacker could request ?file=../../etc/passwd to access any file on the server. Always sanitize file paths and use path.basename() to prevent directory traversal.' }
    ]
  },
];

export const BREACH_DATABASE = [
  { name: 'Yahoo', year: 2013, records: '3 billion', types: ['Names', 'Email', 'Passwords', 'Security Questions'], severity: 'critical' },
  { name: 'LinkedIn', year: 2021, records: '700 million', types: ['Names', 'Email', 'Phone', 'Professional data'], severity: 'high' },
  { name: 'Facebook', year: 2019, records: '533 million', types: ['Phone numbers', 'Names', 'Email', 'Locations'], severity: 'high' },
  { name: 'Adobe', year: 2013, records: '153 million', types: ['Email', 'Passwords', 'Credit card hints'], severity: 'critical' },
  { name: 'Equifax', year: 2017, records: '147 million', types: ['SSN', 'Birth dates', 'Addresses', 'License numbers'], severity: 'critical' },
  { name: 'Marriott', year: 2018, records: '500 million', types: ['Names', 'Passport numbers', 'Email', 'Credit cards'], severity: 'critical' },
  { name: 'Twitter', year: 2022, records: '5.4 million', types: ['Email', 'Phone numbers', 'Usernames'], severity: 'medium' },
  { name: 'Dropbox', year: 2012, records: '68 million', types: ['Email', 'Passwords'], severity: 'high' },
  { name: 'Canva', year: 2019, records: '137 million', types: ['Names', 'Email', 'Passwords', 'Location'], severity: 'high' },
  { name: 'MyFitnessPal', year: 2018, records: '150 million', types: ['Usernames', 'Email', 'Passwords'], severity: 'high' },
];

export const COMMON_PASSWORDS = [
  '123456','password','123456789','12345678','12345','1234567','1234567890','qwerty',
  'abc123','111111','password1','iloveyou','sunshine','princess','admin','welcome',
  'monkey','dragon','master','letmein','login','football','shadow','baseball',
  '!@#$%^&*','charlie','donald','qwerty123','passw0rd','trustno1',
];

export const DAILY_CHALLENGE_POOL = [
  { type: 'trivia', question: 'What does "HTTPS" stand for?', options: ['HyperText Transfer Protocol Secure', 'High Tech Protection System', 'Hybrid Text Protocol Standard', 'HyperText Transmission Protocol Secure'], correct: 0 },
  { type: 'trivia', question: 'What is phishing?', options: ['A type of malware', 'A social engineering attack via deceptive messages', 'A network scanning technique', 'A password cracking method'], correct: 1 },
  { type: 'trivia', question: 'What is the most secure form of 2FA?', options: ['SMS code', 'Email code', 'Hardware security key', 'Security questions'], correct: 2 },
  { type: 'trivia', question: 'What is a zero-day exploit?', options: ['An exploit discovered on Jan 1', 'An exploit with no known patch', 'An exploit that takes zero days to execute', 'A harmless test exploit'], correct: 1 },
  { type: 'trivia', question: 'What does VPN stand for?', options: ['Virtual Private Network', 'Verified Protection Node', 'Virtual Protocol Number', 'Visual Processing Network'], correct: 0 },
  { type: 'trivia', question: 'Which is the strongest password?', options: ['P@ssw0rd!', 'correct-horse-battery-staple', 'Admin123!', 'Qwerty2024'], correct: 1 },
  { type: 'trivia', question: 'What is ransomware?', options: ['Software that deletes files', 'Malware that encrypts data and demands payment', 'A network monitoring tool', 'An antivirus program'], correct: 1 },
  { type: 'trivia', question: 'What is social engineering?', options: ['Building social media platforms', 'Manipulating people into divulging information', 'Engineering social networks', 'Testing social media security'], correct: 1 },
  { type: 'trivia', question: 'What does a firewall do?', options: ['Prevents physical fires in servers', 'Monitors and controls network traffic', 'Encrypts all data', 'Removes malware'], correct: 1 },
  { type: 'trivia', question: 'What is two-factor authentication?', options: ['Using two passwords', 'Using two different devices', 'Verifying identity with two different methods', 'Logging in twice'], correct: 2 },
  { type: 'trivia', question: 'What is a DDoS attack?', options: ['Data Destruction over Systems', 'Distributed Denial of Service', 'Digital Domain Security', 'Direct Data Operating System'], correct: 1 },
  { type: 'trivia', question: 'What is encryption?', options: ['Deleting sensitive data', 'Converting data into unreadable code', 'Compressing files', 'Backing up data'], correct: 1 },
];
