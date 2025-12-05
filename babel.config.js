module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Web'de "prototype" hatasını önleyen kritik satır budur:
      'react-native-reanimated/plugin',
    ],
  };
};