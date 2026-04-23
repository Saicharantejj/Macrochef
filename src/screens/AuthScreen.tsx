import React, { useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { supabase } from "../lib/supabase";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuth = async () => {
    setError("");
    setLoading(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;

        // Create user profile
        if (data.user) {
          const { error: profileError } = await supabase
            .from("user_profiles")
            .insert({
              id: data.user.id,
              goal: "balanced",
              daily_calories: 2000,
              daily_protein: 150,
              daily_carbs: 200,
              daily_fat: 65,
            });
          if (profileError) {
            console.error("Profile creation error:", profileError);
            throw new Error(`Profile creation failed: ${profileError.message}`);
          }
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.title}>MacroChef</Text>
        <Text style={styles.subtitle}>
          {isSignUp ? "Create Account" : "Sign In"}
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#8B93A0"
          value={email}
          onChangeText={setEmail}
          editable={!loading}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#8B93A0"
          value={password}
          onChangeText={setPassword}
          editable={!loading}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleAuth}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>
              {isSignUp ? "Sign Up" : "Sign In"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
          <Text style={styles.toggleText}>
            {isSignUp ? "Already have an account?" : "Need an account?"}{" "}
            <Text style={styles.toggleLink}>
              {isSignUp ? "Sign In" : "Sign Up"}
            </Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#8B93A0",
    marginBottom: 32,
    textAlign: "center",
  },
  input: {
    backgroundColor: CHARCOAL,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    color: LIGHT_TEXT,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  button: {
    backgroundColor: SAGE_GREEN,
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  toggleText: {
    marginTop: 16,
    textAlign: "center",
    color: "#8B93A0",
    fontSize: 14,
  },
  toggleLink: {
    color: SAGE_GREEN,
    fontWeight: "600",
  },
  error: {
    color: "#FF6B6B",
    marginBottom: 12,
    fontSize: 14,
    textAlign: "center",
  },
});
