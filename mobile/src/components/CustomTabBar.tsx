import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { theme } from '../theme';

const { width } = Dimensions.get('window');

interface TabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

interface TabItem {
  key: string;
  name: string;
  icon: string;
  label: string;
}

const CustomTabBar: React.FC<TabBarProps> = ({ state, descriptors, navigation }) => {
  const tabItems: TabItem[] = [
    { key: 'Home', name: 'Home', icon: '🏠', label: 'Home' },
    { key: 'Explore', name: 'Explore', icon: '🔍', label: 'Explore' },
    { key: 'Portfolio', name: 'Portfolio', icon: '📊', label: 'Portfolio' },
    { key: 'Market', name: 'Market', icon: '📈', label: 'Market' },
    { key: 'Wallet', name: 'Wallet', icon: '💰', label: 'Wallet' },
  ];

  const getTabIcon = (routeName: string): string => {
    const tab = tabItems.find(item => item.name === routeName);
    return tab?.icon || '📱';
  };

  const getTabLabel = (routeName: string): string => {
    const tab = tabItems.find(item => item.name === routeName);
    return tab?.label || routeName;
  };

  return (
    <View style={styles.container}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = getTabLabel(route.name);
        const icon = getTabIcon(route.name);

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tab}
          >
            <View style={styles.tabContent}>
              <Text style={[
                styles.tabIcon,
                isFocused && styles.tabIconFocused
              ]}>
                {icon}
              </Text>
              <Text style={[
                styles.tabLabel,
                isFocused && styles.tabLabelFocused
              ]}>
                {label}
              </Text>
            </View>
            
            {isFocused && (
              <View style={styles.activeIndicator} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingBottom: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    ...theme.shadows.lg,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xs,
    position: 'relative',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    fontSize: 24,
    marginBottom: theme.spacing.xs,
    opacity: 0.6,
  },
  tabIconFocused: {
    opacity: 1,
    transform: [{ scale: 1.1 }],
  },
  tabLabel: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  tabLabelFocused: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: -8,
    width: 16,
    height: 3,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
});

export default CustomTabBar;
