import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../../firebaseConfig';

export default function SignUpScreen() {
  const [fullName, setFullName] = useState('');
  const [nid, setNid] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    setErrorMsg('');

    if (!fullName || !nid || !phone || !email || !password) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Set display name
      await updateProfile(user, { displayName: fullName });

      // 3. Add user data to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        fullName,
        nid,
        phone,
        email,
        rating: 1,
        verified: true,
        createdAt: serverTimestamp(),
        work: [],
        acceptedWorks: [],
      });

      // 4. Save registration flag in AsyncStorage - DO NOT WAIT FOR IT
      // This runs in background and doesn't block navigation
      AsyncStorage.setItem('hasRegistered', 'true');

      // 5. Sign out user in background - DO NOT WAIT FOR IT
      // Navigation happens immediately while signOut runs in background
      signOut(auth);

      // 6. INSTANT NAVIGATION - No waiting for anything
      // Stop loading and navigate immediately
      setLoading(false);
      router.replace('/auth/login');

    } catch (error: any) {
      let message = 'Something went wrong. Please try again.';
      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            message = 'This email is already registered. Please log in instead.';
            break;
          case 'auth/invalid-email':
            message = 'The email address is invalid.';
            break;
          case 'auth/weak-password':
            message = 'Password is too weak. Use at least 6 characters.';
            break;
          case 'auth/network-request-failed':
            message = 'No Internet. Please check your internet connection.';
            break;
          case 'auth/operation-not-allowed':
            message = 'Email/password accounts are not enabled. Contact support.';
            break;
          default:
            message = error.message || message;
        }
      }
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E8F1FD" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Title Section */}
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join us by filling in your details</Text>

          {/* Error Message */}
          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          {/* Input Fields */}
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Full Name"
              placeholderTextColor="#999"
              value={fullName}
              onChangeText={setFullName}
              style={styles.input}
              autoCapitalize="words"
            />
            <TextInput
              placeholder="NID Number"
              placeholderTextColor="#999"
              value={nid}
              onChangeText={setNid}
              style={styles.input}
              keyboardType="number-pad"
            />
            <TextInput
              placeholder="Phone Number"
              placeholderTextColor="#999"
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
              keyboardType="phone-pad"
            />
            <TextInput
              placeholder="Email"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              placeholder="Password"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              secureTextEntry
            />
          </View>

          {/* Sign Up Button */}
          <LinearGradient
            colors={['#4A90E2', '#50E3C2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <TouchableOpacity
              onPress={handleSignUp}
              disabled={loading}
              activeOpacity={0.8}
              style={styles.button}
            >
              <Text style={styles.buttonText}>{loading ? 'Signing Up...' : 'Sign Up'}</Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* Already have account link */}
          <View style={styles.linkContainer}>
            <Text style={styles.linkText}>Already have an account? </Text>
            <Link href="/auth/login" style={styles.link}>
              Sign In
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F1FD',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 30,
    paddingTop: 60,
    paddingBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#4A90E2',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 35,
  },
  inputContainer: {
    marginBottom: 5,
  },
  input: {
    height: 56,
    borderColor: '#B8D4F1',
    borderWidth: 1.5,
    borderRadius: 28,
    paddingHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    color: '#333',
    fontSize: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  buttonGradient: {
    borderRadius: 28,
    marginTop: 10,
    marginBottom: 25,
    shadowColor: '#4A90E2',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  button: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkText: {
    textAlign: 'center',
    color: '#555',
    fontSize: 16,
  },
  link: {
    color: '#4A90E2',
    fontWeight: '600',
    fontSize: 16,
  },
  errorText: {
    color: '#E74C3C',
    marginBottom: 15,
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 14,
  },
});



