// Learn more https://docs.expo.dev/guides/customizing-metro
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Git worktrees of parallel sessions live in .claude/worktrees with their own node_modules;
// generated native folders and docs are not part of the JS bundle either.
const ignored = ['.claude', 'android', 'ios', 'docs', 'coverage'].map(
  (dir) => new RegExp(`^${path.join(__dirname, dir).replace(/[\\/]/g, '[\\\\/]')}[\\\\/].*`),
);
config.resolver.blockList = [...[].concat(config.resolver.blockList ?? []), ...ignored];

module.exports = config;
