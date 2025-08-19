import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  StatusBar,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';
import CustomButton from '../components/CustomButton';

const { width } = Dimensions.get('window');

interface ProfileSection {
  id: string;
  title: string;
  items: ProfileItem[];
}

interface ProfileItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  type: 'navigation' | 'toggle' | 'action';
  value?: boolean;
  onPress?: () => void;
  route?: string;
}

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    // TODO: Load user profile data from API
    console.log('Loading profile data...');
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfileData();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              console.error('Logout error:', error);
            }
          },
        },
      ]
    );
  };

  const handleEditProfile = () => {
    // TODO: Navigate to edit profile screen
    console.log('Edit profile');
  };

  const handleChangePassword = () => {
    // TODO: Navigate to change password screen
    console.log('Change password');
  };

  const handleKYCStatus = () => {
    // TODO: Navigate to KYC screen
    console.log('KYC status');
  };

  const handleNotificationsToggle = (value: boolean) => {
    setNotificationsEnabled(value);
    // TODO: Update notifications preference via API
    console.log('Notifications:', value);
  };

  const handleBiometricToggle = (value: boolean) => {
    setBiometricEnabled(value);
    // TODO: Update biometric preference via API
    console.log('Biometric:', value);
  };

  const handleDarkModeToggle = (value: boolean) => {
    setDarkModeEnabled(value);
    // TODO: Update dark mode preference via API
    console.log('Dark mode:', value);
  };

  const profileSections: ProfileSection[] = [
    {
      id: 'account',
      title: 'Account',
      items: [
        {
          id: 'edit-profile',
          title: 'Edit Profile',
          subtitle: 'Update your personal information',
          icon: '👤',
          type: 'navigation',
          onPress: handleEditProfile,
        },
        {
          id: 'change-password',
          title: 'Change Password',
          subtitle: 'Update your login credentials',
          icon: '🔒',
          type: 'navigation',
          onPress: handleChangePassword,
        },
        {
          id: 'kyc-status',
          title: 'KYC Status',
          subtitle: user?.kycProfile?.status === 'APPROVED' ? 'Verified' : 'Pending verification',
          icon: '✅',
          type: 'navigation',
          onPress: handleKYCStatus,
        },
      ],
    },
    {
      id: 'preferences',
      title: 'Preferences',
      items: [
        {
          id: 'notifications',
          title: 'Push Notifications',
          subtitle: 'Receive updates about your investments',
          icon: '🔔',
          type: 'toggle',
          value: notificationsEnabled,
          onPress: () => handleNotificationsToggle(!notificationsEnabled),
        },
        {
          id: 'biometric',
          title: 'Biometric Login',
          subtitle: 'Use fingerprint or face ID to login',
          icon: '👆',
          type: 'toggle',
          value: biometricEnabled,
          onPress: () => handleBiometricToggle(!biometricEnabled),
        },
        {
          id: 'dark-mode',
          title: 'Dark Mode',
          subtitle: 'Switch to dark theme',
          icon: '🌙',
          type: 'toggle',
          value: darkModeEnabled,
          onPress: () => handleDarkModeToggle(!darkModeEnabled),
        },
      ],
    },
    {
      id: 'security',
      title: 'Security',
      items: [
        {
          id: 'two-factor',
          title: 'Two-Factor Authentication',
          subtitle: 'Add an extra layer of security',
          icon: '🔐',
          type: 'navigation',
          route: 'TwoFactorAuth',
        },
        {
          id: 'login-history',
          title: 'Login History',
          subtitle: 'View your recent login activity',
          icon: '📱',
          type: 'navigation',
          route: 'LoginHistory',
        },
        {
          id: 'device-management',
          title: 'Device Management',
          subtitle: 'Manage your connected devices',
          icon: '💻',
          type: 'navigation',
          route: 'DeviceManagement',
        },
      ],
    },
    {
      id: 'support',
      title: 'Support & Help',
      items: [
        {
          id: 'help-center',
          title: 'Help Center',
          subtitle: 'Find answers to common questions',
          icon: '❓',
          type: 'navigation',
          route: 'HelpCenter',
        },
        {
          id: 'contact-support',
          title: 'Contact Support',
          subtitle: 'Get help from our team',
          icon: '💬',
          type: 'navigation',
          route: 'Support',
        },
        {
          id: 'feedback',
          title: 'Send Feedback',
          subtitle: 'Help us improve the app',
          icon: '📝',
          type: 'navigation',
          route: 'Feedback',
        },
      ],
    },
    {
      id: 'legal',
      title: 'Legal & Privacy',
      items: [
        {
          id: 'terms-of-service',
          title: 'Terms of Service',
          subtitle: 'Read our terms and conditions',
          icon: '📋',
          type: 'navigation',
          route: 'TermsOfService',
        },
        {
          id: 'privacy-policy',
          title: 'Privacy Policy',
          subtitle: 'Learn about data protection',
          icon: '🔒',
          type: 'navigation',
          route: 'PrivacyPolicy',
        },
        {
          id: 'data-export',
          title: 'Export My Data',
          subtitle: 'Download your personal data',
          icon: '📤',
          type: 'navigation',
          route: 'DataExport',
        },
      ],
    },
  ];

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.profileInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.firstName?.charAt(0) || 'U'}
          </Text>
        </View>
        
        <View style={styles.userDetails}>
          <Text style={styles.userName}>
            {user?.firstName} {user?.lastName}
          </Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.userStatus}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: user?.isVerified ? theme.colors.success : theme.colors.warning }
            ]}>
              <Text style={styles.statusText}>
                {user?.isVerified ? 'Verified' : 'Unverified'}
              </Text>
            </View>
            {user?.kycProfile?.status === 'APPROVED' && (
              <View style={[styles.statusBadge, { backgroundColor: theme.colors.success }]}>
                <Text style={styles.statusText}>KYC Approved</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
        <Text style={styles.editButtonText}>Edit</Text>
      </TouchableOpacity>
    </View>
  );

  const renderProfileItem = (item: ProfileItem) => (
    <TouchableOpacity
      key={item.id}
      style={styles.profileItem}
      onPress={item.onPress}
      disabled={item.type === 'toggle'}
    >
      <View style={styles.itemLeft}>
        <Text style={styles.itemIcon}>{item.icon}</Text>
        <View style={styles.itemContent}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          {item.subtitle && (
            <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
          )}
        </View>
      </View>

      <View style={styles.itemRight}>
        {item.type === 'toggle' ? (
          <Switch
            value={item.value}
            onValueChange={item.onPress}
            trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            thumbColor={theme.colors.background}
          />
        ) : (
          <Text style={styles.itemArrow}>›</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderProfileSection = (section: ProfileSection) => (
    <View key={section.id} style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.sectionContent}>
        {section.items.map(renderProfileItem)}
      </View>
    </View>
  );

  const renderLogoutButton = () => (
    <View style={styles.logoutSection}>
      <CustomButton
        title="Logout"
        onPress={handleLogout}
        variant="danger"
        fullWidth
      />
    </View>
  );

  const renderAppInfo = () => (
    <View style={styles.appInfoSection}>
      <Text style={styles.appInfoText}>
        Bricks Platform v1.0.0
      </Text>
      <Text style={styles.appInfoText}>
        © 2024 Bricks Platform. All rights reserved.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderHeader()}
        
        {profileSections.map(renderProfileSection)}
        
        {renderLogoutButton()}
        {renderAppInfo()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.card,
    marginHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  avatarText: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  userEmail: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  userStatus: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  statusText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  editButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.base,
    backgroundColor: theme.colors.primary,
  },
  editButtonText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  section: {
    marginTop: theme.spacing.xl,
    paddingHorizontal: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  sectionContent: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  profileItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
    width: 32,
    textAlign: 'center',
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  itemSubtitle: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  itemRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemArrow: {
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.bold,
  },
  logoutSection: {
    paddingHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.xl,
  },
  appInfoSection: {
    paddingHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.xl,
    alignItems: 'center',
  },
  appInfoText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
});

export default ProfileScreen;
