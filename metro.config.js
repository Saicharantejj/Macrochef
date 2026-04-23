const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.watchFolders = [__dirname];

config.resolver.sourceExts = ['jsx', 'js', 'json', 'ts', 'tsx', 'cjs'];

module.exports = config;
