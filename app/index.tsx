import { useEffect, useState } from "react";
import { Text, View, Image, StyleSheet, TouchableOpacity, StatusBar, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { onAuthStateChanged } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "@/firebaseConfig";

export default function Index() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true); // Loading state

  useEffect(() => {
    // Check authentication and registration status on app start
    const checkAuthStatus = async () => {
      try {
        // First, check if user is already logged in with Firebase
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
          if (user) {
            // User is logged in, navigate to home
            router.replace("/Home/(tabs)");
          } else {
            // User is not logged in, show login screen
            router.replace("/auth/login");
          }
          setCheckingAuth(false);
        });

        return () => unsubscribe();
      } catch (error) {
        // On error, default to login screen
        router.replace("/auth/login");
        setCheckingAuth(false);
      }
    };

    checkAuthStatus();
  }, []);

  // Removed handleStart function - no longer needed as we navigate automatically

  // Always show loading while checking authentication and determining which screen to show
  // This prevents flickering and ensures smooth navigation
  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/loading-logo.jpg")}
        style={styles.loadingImage}
        resizeMode="contain"
      />
      <ActivityIndicator size="large" color="#4A90E2" style={styles.spinner} />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F1FD',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingImage: {
    width: 200,
    height: 200,
    marginBottom: 30,
    borderRadius: 20,
  },
  spinner: {
    marginTop: 20,
  },
  loadingText: {
    marginTop: 15,
    color: '#4A90E2',
    fontSize: 18,
    fontWeight: '600',
  },
  icon: {
    width: 250,
    height: 250,
    marginBottom: 30,
    borderRadius: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#3B7CF5',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#4b4f56',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  buttonGradient: {
    width: '80%',
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
});
