// Mock for @expo/vector-icons/Ionicons (default import)
const React = require('react');

const MockIcon = (props) => {
  return React.createElement('Text', { testID: 'icon-ionicons', ...props }, props.name || '');
};

MockIcon.displayName = 'Ionicons';
MockIcon.glyphMap = {};

module.exports = MockIcon;
