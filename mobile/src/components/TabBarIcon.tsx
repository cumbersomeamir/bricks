import React from 'react';
import { Text } from 'react-native';

interface TabBarIconProps {
  route: string;
  focused: boolean;
  color: string;
  size: number;
}

const TabBarIcon: React.FC<TabBarIconProps> = ({ route, focused, color, size }) => {
  const getIcon = (routeName: string) => {
    switch (routeName) {
      case 'Home':
        return focused ? '🏠' : '🏠';
      case 'Explore':
        return focused ? '🔍' : '🔍';
      case 'Portfolio':
        return focused ? '📊' : '📊';
      case 'SecondaryMarket':
        return focused ? '📈' : '📈';
      case 'Wallet':
        return focused ? '💰' : '💰';
      case 'Profile':
        return focused ? '👤' : '👤';
      default:
        return '❓';
    }
  };

  return (
    <Text style={{ fontSize: size, color }}>
      {getIcon(route)}
    </Text>
  );
};

export default TabBarIcon;
