// Mock for @expo/vector-icons/MaterialCommunityIcons (default import)
const React = require('react');

const MockIcon = (props) => {
  return React.createElement('Text', { testID: 'icon-mci', ...props }, props.name || '');
};

MockIcon.displayName = 'MaterialCommunityIcons';
MockIcon.glyphMap = {};

module.exports = MockIcon;
