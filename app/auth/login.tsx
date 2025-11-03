import NetInfo from '@react-native-community/netinfo';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { auth } from '../../firebaseConfig';

const LogIn: React.FC = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  const handleChange = (key: keyof typeof formData, value: string) => {
    setFormData({ ...formData, [key]: value });
    setErrorMsg('');
  };

  const isValidEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
  };

  const handleSubmit = async () => {
    const { email, password } = formData;
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    if (!isValidEmail(email.trim())) {
      setErrorMsg('Invalid email address.');
      return;
    }

    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
      setErrorMsg('No internet connection. Please check your network.');
      return;
    }

    setLoading(true);

    try {
      // Sign in the user with Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // After successful login, navigate to home screen
      // User is now authenticated and will stay logged in until they sign out
      router.replace('/Home/(tabs)');
    } catch (error: any) {
      // Handle Firebase authentication errors
      if (error.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid email or password. Please check your credentials.');
      } else if (error.code === 'auth/wrong-password') {
        setErrorMsg('Incorrect password. Please try again.');
      } else if (error.code === 'auth/user-not-found') {
        setErrorMsg('No account found with this email. Please sign up first.');
      } else if (error.code === 'auth/invalid-email') {
        setErrorMsg('Invalid email address format.');
      } else if (error.code === 'auth/network-request-failed') {
        setErrorMsg('Cannot connect to server. Check your internet connection.');
      } else if (error.code === 'auth/too-many-requests') {
        setErrorMsg('Too many failed attempts. Please try again later.');
      } else if (error.code === 'auth/user-disabled') {
        setErrorMsg('This account has been disabled.');
      } else {
        setErrorMsg('Login failed. Please check your email and password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email.trim()) {
      setErrorMsg('Please enter your email first.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, formData.email.trim());
      setErrorMsg('');
      Alert.alert('Reset Email Sent', 'Please check your inbox.');
      setForgotMode(false);
      setFormData({ ...formData, password: '' });
    } catch (err: any) {
      setErrorMsg('Failed to send reset email. Please try again.');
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
          {/* Title */}
          <Text style={styles.title}>{forgotMode ? 'Reset Password' : 'Login'}</Text>

          {/* Error Message */}
          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          {!forgotMode ? (
            <>
              {/* Email Input */}
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={formData.email}
                  onChangeText={(text) => handleChange('email', text)}
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#999"
                  secureTextEntry
                  value={formData.password}
                  onChangeText={(text) => handleChange('password', text)}
                />
              </View>

              {/* Forgot Password Link */}
              <TouchableOpacity
                onPress={() => setForgotMode(true)}
                style={styles.forgotContainer}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>

              {/* Login Button */}
              <LinearGradient
                colors={['#4A90E2', '#50E3C2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={loading}
                  activeOpacity={0.8}
                  style={styles.button}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Log In</Text>
                  )}
                </TouchableOpacity>
              </LinearGradient>

              {/* Register Link */}
              <View style={styles.registerContainer}>
                <Text style={styles.registerText}>If you don't have an account, please </Text>
                <Link href="/auth/signup" style={styles.registerLink}>
                  Register.
                </Link>
              </View>
            </>
          ) : (
            <>
              {/* Forgot Password Mode */}
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={formData.email}
                  onChangeText={(text) => handleChange('email', text)}
                />
              </View>

              <LinearGradient
                colors={['#4A90E2', '#50E3C2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <TouchableOpacity
                  onPress={handleForgotPassword}
                  disabled={loading}
                  activeOpacity={0.8}
                  style={styles.button}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Send Reset Email</Text>
                  )}
                </TouchableOpacity>
              </LinearGradient>

              <TouchableOpacity onPress={() => setForgotMode(false)} style={{ marginTop: 20 }}>
                <Text style={[styles.forgotText, { textAlign: 'center' }]}>Back to Login</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default LogIn;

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
    marginBottom: 40,
    letterSpacing: 0.5,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    height: 56,
    borderColor: '#B8D4F1',
    borderWidth: 1.5,
    borderRadius: 28,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    color: '#333',
    fontSize: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  forgotContainer: {
    alignSelf: 'flex-end',
    marginBottom: 10,
    marginTop: -10,
  },
  forgotText: {
    color: '#4A90E2',
    fontWeight: '500',
    fontSize: 14,
    fontStyle: 'italic',
  },
  buttonGradient: {
    borderRadius: 28,
    marginTop: 20,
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
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  registerText: {
    fontSize: 16,
    color: '#555',
  },
  registerLink: {
    fontWeight: '600',
    color: '#4A90E2',
    fontSize: 16,
  },
  errorText: {
    color: '#E74C3C',
    marginBottom: 20,
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 14,
  },
});
