require('dotenv/config');
module.exports = {
  expo: {
    name: "Chalk",
    slug: "chalk",
    version: "1.0.9",
    runtimeVersion: {
      policy: "sdkVersion"
    },
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#000000"
    },
    assetBundlePatterns: [
      "**/*"
    ],
    ios: {
      buildNumber: "1",
      requireFullScreen: true,
      supportsTablet: false,
      bundleIdentifier: "com.sturlese.chalk",
      usesAppleSignIn: true,      // mantiene Sign-in with Apple
      infoPlist: {
        "ITSAppUsesNonExemptEncryption": false
      }
    },
    android: {
      versionCode: "5", 
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#000000"
      },
      package: "com.sturlese.chalk"
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    scheme: ["chalk", "com.sturlese.chalk"],
    extra: {
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
      AMPLITUDE_API_KEY: process.env.AMPLITUDE_API_KEY,
      // Dev-only login identity. Set locally in .env (git-ignored); never commit values.
      // Email + password are required to enable dev login; the rest are optional.
      DEV_LOGIN_EMAIL: process.env.DEV_LOGIN_EMAIL,
      DEV_LOGIN_PASSWORD: process.env.DEV_LOGIN_PASSWORD,
      DEV_LOGIN_USER_ID: process.env.DEV_LOGIN_USER_ID,
      DEV_LOGIN_NAME: process.env.DEV_LOGIN_NAME,
      eas: {
        projectId: "1c57e37f-3fc5-4c2a-b437-cf1c00f91faa"
      }
    },
    plugins: [
      "expo-router",
      "expo-asset",
      "expo-apple-authentication",
      "expo-secure-store"
    ]
  }
};