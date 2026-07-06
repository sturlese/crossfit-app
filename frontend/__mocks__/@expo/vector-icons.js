// Mock for @expo/vector-icons
const React = require('react');

// Create a proper React component for icons
const createIconSet = (name) => {
  const IconComponent = (props) => {
    return React.createElement('Text', { testID: `icon-${name}`, ...props }, props.name || '');
  };
  IconComponent.displayName = name;
  // Add glyphMap for TypeScript typing support (keyof typeof Ionicons.glyphMap)
  IconComponent.glyphMap = {};
  return IconComponent;
};

module.exports = {
  AntDesign: createIconSet('AntDesign'),
  Entypo: createIconSet('Entypo'),
  EvilIcons: createIconSet('EvilIcons'),
  Feather: createIconSet('Feather'),
  FontAwesome: createIconSet('FontAwesome'),
  FontAwesome5: createIconSet('FontAwesome5'),
  Foundation: createIconSet('Foundation'),
  Ionicons: createIconSet('Ionicons'),
  MaterialCommunityIcons: createIconSet('MaterialCommunityIcons'),
  MaterialIcons: createIconSet('MaterialIcons'),
  Octicons: createIconSet('Octicons'),
  SimpleLineIcons: createIconSet('SimpleLineIcons'),
  Zocial: createIconSet('Zocial'),
  createIconSet: () => createIconSet('CustomIcon'),
  createIconSetFromFontello: () => createIconSet('Fontello'),
  createIconSetFromIcoMoon: () => createIconSet('IcoMoon'),
  createMultiStyleIconSet: () => createIconSet('MultiStyle'),
};
