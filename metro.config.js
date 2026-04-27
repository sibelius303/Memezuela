const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for .ogg audio files
config.resolver.assetExts.push('ogg');

module.exports = config;
