/**
 * Create Admin Account Script
 * 
 * This script creates an admin account in Firebase Auth and Firestore.
 * 
 * Usage:
 * 1. Install dependencies: npm install firebase
 * 2. Edit the admin credentials below
 * 3. Run: node scripts/createAdmin.js
 */

const { initializeApp } = require('firebase/app');
const { getAuth, createUserWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, doc, setDoc, Timestamp } = require('firebase/firestore');

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAd1CgAsQtZiGJ6LKYuJjruMyacVDevVv8",
  authDomain: "quickfix-8d7b6.firebaseapp.com",
  projectId: "quickfix-8d7b6",
  storageBucket: "quickfix-8d7b6.firebasestorage.app",
  messagingSenderId: "237450345449",
  appId: "1:237450345449:web:f31a667cbacd77b0d42978"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/**
 * Creates an admin account
 * @param {string} email - Admin email address
 * @param {string} password - Admin password (min 6 characters)
 * @param {string} fullName - Admin's full name
 * @param {string} role - Admin role (default: 'admin')
 */
async function createAdmin(email, password, fullName, role = 'admin') {
//   console.log('🚀 Starting admin account creation...\n');
  
  try {
    // Validation
    if (!email || !password || !fullName) {
      throw new Error('Email, password, and full name are required');
    }
    
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    // 1. Create Firebase Auth user
    console.log('📝 Creating Firebase Authentication user...');
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    
    console.log('✅ Firebase Auth user created');
    console.log(`   UID: ${uid}\n`);
    
    // 2. Add to admins collection
    console.log('📝 Adding to admins collection...');
    await setDoc(doc(db, 'admins', uid), {
      uid: uid,
      email: email,
      fullName: fullName,
      role: role,
      createdAt: Timestamp.now(),
      permissions: [
        'manage_users',
        'manage_posts',
        'manage_complaints',
        'view_analytics'
      ]
    });
    
    console.log('✅ Added to admins collection\n');
    
    // 3. Add to users collection (so admin can also use regular features)
    console.log('📝 Adding to users collection...');
    await setDoc(doc(db, 'users', uid), {
      uid: uid,
      fullName: fullName,
      email: email,
      phone: '',
      nid: '',
      rating: 5,
      ratingCount: 0,
      verified: true,
      createdAt: Timestamp.now(),
      work: [],
      acceptedWorks: [],
      postedWorks: [],
      walletBalance: 0,
    });
    
    console.log('✅ Added to users collection\n');
    
    // Success message
    console.log('═══════════════════════════════════════════');
    console.log('🎉 ADMIN ACCOUNT CREATED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════');
    console.log(`Email:    ${email}`);
    console.log(`Password: ${password}`);
    console.log(`Name:     ${fullName}`);
    console.log(`Role:     ${role}`);
    console.log(`UID:      ${uid}`);
    console.log('═══════════════════════════════════════════\n');
    console.log('⚠️  IMPORTANT: Save these credentials securely!');
    console.log('⚠️  Change the password after first login.\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('═══════════════════════════════════════════');
    console.error('❌ ERROR CREATING ADMIN ACCOUNT');
    console.error('═══════════════════════════════════════════');
    console.error(`Error: ${error.message}`);
    console.error(`Code:  ${error.code || 'N/A'}\n`);
    
    if (error.code === 'auth/email-already-in-use') {
      console.log('💡 Tip: This email is already registered.');
      console.log('   If you want to make an existing user an admin,');
      console.log('   add their UID to the admins collection manually.\n');
    }
    
    process.exit(1);
  }
}

// ========================================
// CONFIGURE YOUR ADMIN CREDENTIALS HERE
// ========================================

const ADMIN_CONFIG = {
  email: 'admin@quickfix.com',        // Change this
  password: 'Admin@123456',            // Change this (min 6 chars)
  fullName: 'System Administrator',    // Change this
  role: 'super-admin'                  // Options: 'admin', 'super-admin', 'moderator'
};

// ========================================
// Run the script
// ========================================

console.log('\n╔═══════════════════════════════════════════╗');
console.log('║      QUICKFIX - ADMIN ACCOUNT CREATOR     ║');
console.log('╚═══════════════════════════════════════════╝\n');

createAdmin(
  ADMIN_CONFIG.email,
  ADMIN_CONFIG.password,
  ADMIN_CONFIG.fullName,
  ADMIN_CONFIG.role
);
