export default {
  expo: {
    name: "frontend",
    slug: "frontend",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "frontend",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,

    ios: { supportsTablet: true },

    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/images/adaptive-icon.png",
        backgroundColor: "#000000",
      },
      edgeToEdgeEnabled: true,
      package: "com.remzi_oz.frontend",
    },

    androidNavigationBar: {
      visible: "immersive",
      backgroundColor: "#00000000",
      barStyle: "light-content",
    },

    web: {
      bundler: "metro",
      output: "static", // Tek sayfa uygulama (SPA) için static şart
      favicon: "./assets/images/favicon.png",
    },

    plugins: [
      [
        "expo-router",
        {
          // Bu kısım head meta etiketleri için origin belirler
          origin: "http://localhost/notgenai/dist",
        },
      ],
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#000",
        },
      ],
    ],

    // 🔥 EN KRİTİK DÜZELTME BURADA:
    experiments: {
      typedRoutes: true,
      // Router'a alt klasörde olduğunu buradan söylüyoruz:
      baseUrl: "/notgenai/dist",
    },

    extra: {
      router: {},
      eas: {
        projectId: "a57d8e2a-c032-43cf-92d6-7a94b6bed379",
      },
    },
  },
};