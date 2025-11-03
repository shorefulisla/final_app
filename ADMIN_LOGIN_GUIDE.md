# 🔐 Admin Login System

## Overview

The admin login system allows authorized administrators to access the admin dashboard with enhanced security checks.

## How It Works

1. **Admin Authentication**: Admins log in using their email and password
2. **Admin Verification**: The system checks if the user exists in the `admins` collection in Firestore
3. **Access Control**: Only verified admins can access the admin dashboard

---

## 📱 Admin Login Screen

**Location**: `/app/auth/admin-login.tsx`

**Features**:
- Dedicated admin login interface
- Email and password authentication
- Admin verification via Firestore
- Show/hide password toggle
- Back button to return to user login
- Error handling for invalid credentials
- Network connectivity check

**Access**: Navigate to `/auth/admin-login` or click "Admin? Login here" on the regular login screen

---

## 🗄️ Database Structure

### Admins Collection

**Collection**: `admins`  
**Document ID**: User's UID (from Firebase Authentication)

**Document Structure**:
```javascript
{
  uid: string,           // User's Firebase Auth UID
  email: string,         // Admin email
  fullName: string,      // Admin name
  role: string,          // Admin role (e.g., "super-admin", "admin")
  createdAt: timestamp,  // When admin was created
  permissions: array,    // Optional: specific permissions
}
```

**Example Document**:
```json
{
  "uid": "abc123xyz789",
  "email": "admin@loklagbe.com",
  "fullName": "System Administrator",
  "role": "super-admin",
  "createdAt": "2025-10-31T12:00:00Z",
  "permissions": ["manage_users", "manage_posts", "manage_complaints"]
}
```

---

## 🔧 Creating Admin Accounts

### Option 1: Using Firebase Console (Recommended)

1. **Create User in Firebase Authentication**:
   - Go to Firebase Console → Authentication → Users
   - Click "Add User"
   - Enter email and password
   - Click "Add User"
   - Copy the generated UID

2. **Add Admin Document in Firestore**:
   - Go to Firebase Console → Firestore Database
   - Navigate to `admins` collection (create if doesn't exist)
   - Click "Add Document"
   - Use the copied UID as Document ID
   - Add fields:
     ```
     uid: [paste UID]
     email: admin@example.com
     fullName: Admin Name
     role: admin
     createdAt: [current timestamp]
     ```
   - Click "Save"

### Option 2: Using Node.js Script

Create a file `scripts/createAdmin.js`:

```javascript
const { initializeApp } = require('firebase/app');
const { getAuth, createUserWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, doc, setDoc, Timestamp } = require('firebase/firestore');

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAd1CgAsQtZiGJ6LKYuJjruMyacVDevVv8",
  authDomain: "quickfix-8d7b6.firebaseapp.com",
  projectId: "quickfix-8d7b6",
  storageBucket: "quickfix-8d7b6.firebasestorage.app",
  messagingSenderId: "237450345449",
  appId: "1:237450345449:web:f31a667cbacd77b0d42978"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function createAdmin(email, password, fullName) {
  try {
    // 1. Create Firebase Auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    
    console.log('✅ Created Firebase Auth user:', uid);
    
    // 2. Add to admins collection
    await setDoc(doc(db, 'admins', uid), {
      uid: uid,
      email: email,
      fullName: fullName,
      role: 'admin',
      createdAt: Timestamp.now(),
      permissions: ['manage_users', 'manage_posts', 'manage_complaints']
    });
    
    console.log('✅ Added to admins collection');
    
    // 3. Optionally add to users collection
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
    
    console.log('✅ Added to users collection');
    console.log('\n🎉 Admin account created successfully!');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`UID: ${uid}`);
    
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
  }
}

// Usage
const adminEmail = 'admin@loklagbe.com';
const adminPassword = 'Admin@123456';
const adminName = 'System Administrator';

createAdmin(adminEmail, adminPassword, adminName);
```

**Run the script**:
```bash
npm install firebase
node scripts/createAdmin.js
```

### Option 3: Using Firestore Rules + Manual Creation

1. First, create a regular user account through the app's signup
2. Get the user's UID from Firebase Console
3. Manually add the UID to the `admins` collection in Firestore

---

## 🔐 Security Considerations

### Firestore Security Rules

Update your Firestore rules to protect the `admins` collection:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Admins collection - only admins can read/write
    match /admins/{adminId} {
      // Allow read if authenticated and user is checking their own admin status
      allow read: if request.auth != null && request.auth.uid == adminId;
      
      // Only existing admins can create new admins
      allow write: if request.auth != null && 
        exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // ... other rules
  }
}
```

### Best Practices

1. **Strong Passwords**: Use strong, unique passwords for admin accounts
2. **Limited Access**: Only create admin accounts when necessary
3. **Audit Trail**: Log admin actions for security auditing
4. **Regular Review**: Periodically review admin accounts and remove unused ones
5. **2FA**: Consider implementing two-factor authentication (future enhancement)

---

## 🚀 Usage

### For Admins

1. Open the Lok Lagbe app
2. On the login screen, tap "Admin? Login here"
3. Enter your admin credentials
4. Tap "Sign In as Admin"
5. You'll be redirected to the Admin Dashboard

### Login Flow

```
User Login Screen
      ↓
Click "Admin? Login here"
      ↓
Admin Login Screen
      ↓
Enter Email & Password
      ↓
Verify Credentials (Firebase Auth)
      ↓
Check Admin Status (Firestore)
      ↓
If Admin → Redirect to Dashboard
If Not Admin → Show Error & Sign Out
```

---

## 🛠️ Troubleshooting

### "Access denied. Admin credentials required."

**Cause**: User exists in Firebase Auth but not in `admins` collection

**Solution**: 
1. Go to Firebase Console → Firestore
2. Add user's UID to `admins` collection
3. Try logging in again

### "No admin account found with this email."

**Cause**: User doesn't exist in Firebase Authentication

**Solution**: Create the user account first using Firebase Console or script

### "Invalid credentials."

**Cause**: Wrong email or password

**Solution**: 
- Double-check email and password
- Use "Forgot Password" on regular login if needed
- Reset password in Firebase Console if necessary

---

## 📊 Admin Dashboard Access

After successful admin login, admins have access to:

- **User Management**: View, verify, and manage all users
- **Post Management**: View and moderate all work posts
- **Complaint Management**: Review and resolve user complaints
- **Statistics**: View platform statistics and analytics
- **Admin Actions**: Perform administrative tasks

---

## 🔄 Upgrading Regular Users to Admin

To promote an existing user to admin:

1. Get the user's UID from Firestore `users` collection
2. Add their UID to the `admins` collection:
   ```javascript
   {
     uid: "user_uid_here",
     email: "user@example.com",
     fullName: "User Name",
     role: "admin",
     createdAt: [timestamp],
     permissions: ["manage_users", "manage_posts"]
   }
   ```
3. User can now log in via admin login screen

---

## 🔥 Quick Setup Checklist

- [ ] Create admin account in Firebase Authentication
- [ ] Add admin UID to `admins` collection in Firestore
- [ ] Test login via admin login screen
- [ ] Verify access to admin dashboard
- [ ] Set up Firestore security rules
- [ ] Document admin credentials securely

---

## 📝 Example Admin Accounts for Testing

For testing purposes, you can create:

```javascript
{
  email: "admin@loklagbe.com",
  password: "Admin@123456",
  fullName: "System Admin",
  role: "super-admin"
}
```

**⚠️ Important**: Change these credentials before production!

---

## 🎯 Future Enhancements

- [ ] Two-factor authentication (2FA)
- [ ] Admin role hierarchy (super-admin, moderator, etc.)
- [ ] Admin action audit logs
- [ ] Email verification for admin accounts
- [ ] Admin invitation system
- [ ] Session timeout for admins
- [ ] IP whitelisting for admin access

---

**Version**: 1.0.0  
**Last Updated**: October 31, 2025  
**Status**: Production Ready ✅
