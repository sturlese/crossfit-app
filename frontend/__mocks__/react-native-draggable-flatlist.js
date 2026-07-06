import React from 'react';
import { View } from 'react-native';

// Mock DraggableFlatList as a simple View that renders items
const DraggableFlatList = React.forwardRef((props, ref) => {
  const { renderItem, data, containerStyle, contentContainerStyle, testID } = props;

  return (
    <View ref={ref} style={[containerStyle, contentContainerStyle]} testID={testID}>
      {data && data.map((item, index) => {
        const rendered = renderItem({
          item,
          getIndex: () => index,
          drag: jest.fn(),
          isActive: false,
        });
        return React.cloneElement(rendered, { key: `item-${index}` });
      })}
    </View>
  );
});

DraggableFlatList.displayName = 'DraggableFlatList';

export const ScaleDecorator = ({ children }) => <>{children}</>;
export const OpacityDecorator = ({ children }) => <>{children}</>;
export const ShadowDecorator = ({ children }) => <>{children}</>;
export const NestableScrollContainer = ({ children }) => <>{children}</>;
export const NestableDraggableFlatList = DraggableFlatList;

export default DraggableFlatList;
