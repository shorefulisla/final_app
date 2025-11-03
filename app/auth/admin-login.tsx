import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth, db } from '../../firebaseConfig';

export default function AdminLoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isValidEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
  };

  const handleAdminLogin = async () => {
    setErrorMsg('');

    // Validation
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    if (!isValidEmail(email.trim())) {
      setErrorMsg('Invalid email address.');
      return;
    }

    // Check internet connection
    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
      setErrorMsg('No internet connection. Please check your network.');
      return;
    }

    setLoading(true);

    try {
      // 1. Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const user = userCredential.user;

      // 2. Check if user is an admin
      const adminDoc = await getDoc(doc(db, 'admins', user.uid));

      if (!adminDoc.exists()) {
        // Not an admin - sign them out immediately
        await auth.signOut();
        setErrorMsg('Access denied. Admin credentials required.');
        return;
      }

      // 3. Admin verified - navigate to admin dashboard
      Alert.alert('Success', 'Welcome, Admin!', [
        {
          text: 'OK',
          onPress: () => router.replace('/admin/dashboard'),
        },
      ]);
    } catch (error: any) {
      console.error('Admin login error:', error);

      // Handle specific Firebase auth errors
      if (error.code === 'auth/wrong-password') {
        setErrorMsg('Incorrect password. Please try again.');
      } else if (error.code === 'auth/invalid-email') {
        setErrorMsg('Invalid email address.');
      } else if (error.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid credentials. Please check your email and password.');
      } else if (error.code === 'auth/network-request-failed') {
        setErrorMsg('Cannot connect to server. Check your internet connection.');
      } else if (error.code === 'auth/too-many-requests') {
        setErrorMsg('Too many failed attempts. Please try again later.');
      } else if (error.code === 'auth/user-not-found') {
        setErrorMsg('No admin account found with this email.');
      } else {
        setErrorMsg('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#E6F2FF', '#ffffff']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{ flex: 1 }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#E6F2FF" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header with Back Button */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color="#3B7CF5" />
            </TouchableOpacity>
          </View>

          {/* Admin Icon */}
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#3B7CF5', '#5AD9D5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconGradient}
            >
              <Ionicons name="shield-checkmark" size={50} color="#fff" />
            </LinearGradient>
          </View>

          <Text style={styles.title}>Admin Login</Text>
          <Text style={styles.subtitle}>
            Enter your admin credentials to access the dashboard
          </Text>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="mail-outline"
                size={20}
                color="#3B7CF5"
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Admin Email"
                placeholderTextColor="#8b8686"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setErrorMsg('');
                }}
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#3B7CF5"
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Admin Password"
                placeholderTextColor="#8b8686"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setErrorMsg('');
                }}
                style={styles.input}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color="#8b8686"
                />
              </TouchableOpacity>
            </View>
          </View>

          <LinearGradient
            colors={['#3B7CF5', '#5AD9D5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <TouchableOpacity
              onPress={handleAdminLogin}
              disabled={loading}
              activeOpacity={0.8}
              style={styles.button}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Signing In...' : 'Sign In as Admin'}
              </Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={20} color="#3B7CF5" />
            <Text style={styles.infoText}>
              Admin access is restricted. Only authorized administrators can log in.
            </Text>
          </View>

          <Text style={styles.linkText}>
            Not an admin?{' '}
            <Link href="/auth/login" style={styles.link}>
              User Login
            </Link>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 60,
  },
  header: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight || 20 : 40,
    left: 24,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B7CF5',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#3B7CF5',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    color: '#555',
    marginBottom: 25,
    paddingHorizontal: 20,
  },
  inputContainer: {
    marginBottom: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderColor: 'rgba(59,124,245,0.5)',
    borderWidth: 1.2,
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 15,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#333',
    fontSize: 15,
  },
  eyeIcon: {
    padding: 5,
  },
  buttonGradient: {
    borderRadius: 14,
    marginTop: 15,
    elevation: 3,
  },
  button: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 124, 245, 0.1)',
    padding: 12,
    borderRadius: 10,
    marginTop: 20,
    borderLeftWidth: 3,
    borderLeftColor: '#3B7CF5',
  },
  infoText: {
    flex: 1,
    marginLeft: 10,
    color: '#3B7CF5',
    fontSize: 13,
    lineHeight: 18,
  },
  linkText: {
    marginTop: 25,
    textAlign: 'center',
    color: '#444',
    fontSize: 16,
  },
  link: {
    color: '#3B7CF5',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorText: {
    color: '#b91c1c',
    marginBottom: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
