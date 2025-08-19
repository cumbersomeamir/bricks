import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';

const { width } = Dimensions.get('window');

interface PropertyCard {
  id: string;
  name: string;
  location: string;
  type: string;
  projectedYield: number;
  minInvestment: number;
  image: string;
}

interface QuickAction {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string[];
  route: string;
}

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [portfolioValue, setPortfolioValue] = useState(0);
  const [totalReturn, setTotalReturn] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);

  // Mock data - replace with API calls
  const recentProperties: PropertyCard[] = [
    {
      id: '1',
      name: 'Tech Park Plaza',
      location: 'Bangalore, KA',
      type: 'Office',
      projectedYield: 8.5,
      minInvestment: 50000,
      image: '🏢',
    },
    {
      id: '2',
      name: 'Retail Mall Complex',
      location: 'Mumbai, MH',
      type: 'Retail',
      projectedYield: 7.2,
      minInvestment: 75000,
      image: '🛍️',
    },
    {
      id: '3',
      name: 'Warehouse Hub',
      location: 'Pune, MH',
      type: 'Warehouse',
      projectedYield: 9.1,
      minInvestment: 60000,
      image: '🏭',
    },
  ];

  const quickActions: QuickAction[] = [
    {
      id: '1',
      title: 'Explore Properties',
      subtitle: 'Find new investments',
      icon: '🔍',
      color: ['#2563EB', '#1D4ED8'],
      route: 'Explore',
    },
    {
      id: '2',
      title: 'Add Funds',
      subtitle: 'Top up your wallet',
      icon: '💰',
      color: ['#10B981', '#059669'],
      route: 'Wallet',
    },
    {
      id: '3',
      title: 'View Portfolio',
      subtitle: 'Track your investments',
      icon: '📊',
      color: ['#F59E0B', '#D97706'],
      route: 'Portfolio',
    },
    {
      id: '4',
      title: 'Trade Units',
      subtitle: 'Buy/sell on market',
      icon: '📈',
      color: ['#8B5CF6', '#7C3AED'],
      route: 'Market',
    },
  ];

  useEffect(() => {
    // Load user data and portfolio metrics
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    // TODO: Replace with actual API calls
    setPortfolioValue(1250000);
    setTotalReturn(125000);
    setMonthlyIncome(8500);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPortfolioData();
    setRefreshing(false);
  };

  const handleQuickAction = (action: QuickAction) => {
    navigation.navigate(action.route as never);
  };

  const handlePropertyPress = (property: PropertyCard) => {
    navigation.navigate('PropertyDetail' as never, { propertyId: property.id } as never);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>Welcome back,</Text>
        <Text style={styles.userName}>{user?.firstName || 'Investor'}!</Text>
      </View>
      <TouchableOpacity style={styles.profileButton}>
        <Text style={styles.profileButtonText}>👤</Text>
      </TouchableOpacity>
    </View>
  );

  const renderPortfolioOverview = () => (
    <View style={styles.portfolioCard}>
      <LinearGradient
        colors={['#2563EB', '#1D4ED8']}
        style={styles.portfolioGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.portfolioTitle}>Portfolio Overview</Text>
        
        <View style={styles.portfolioMetrics}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>₹{portfolioValue.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Total Value</Text>
          </View>
          
          <View style={styles.metricDivider} />
          
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>₹{totalReturn.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Total Return</Text>
          </View>
          
          <View style={styles.metricDivider} />
          
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>₹{monthlyIncome.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Monthly Income</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsGrid}>
        {quickActions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={styles.quickActionCard}
            onPress={() => handleQuickAction(action)}
          >
            <LinearGradient
              colors={action.color}
              style={styles.quickActionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.quickActionIcon}>{action.icon}</Text>
              <Text style={styles.quickActionTitle}>{action.title}</Text>
              <Text style={styles.quickActionSubtitle}>{action.subtitle}</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderRecentProperties = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Properties</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Explore' as never)}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.propertiesScroll}
      >
        {recentProperties.map((property) => (
          <TouchableOpacity
            key={property.id}
            style={styles.propertyCard}
            onPress={() => handlePropertyPress(property)}
          >
            <View style={styles.propertyImage}>
              <Text style={styles.propertyImageText}>{property.image}</Text>
            </View>
            
            <View style={styles.propertyInfo}>
              <Text style={styles.propertyName} numberOfLines={1}>
                {property.name}
              </Text>
              <Text style={styles.propertyLocation} numberOfLines={1}>
                {property.location}
              </Text>
              <Text style={styles.propertyType}>{property.type}</Text>
              
              <View style={styles.propertyMetrics}>
                <View style={styles.propertyMetric}>
                  <Text style={styles.propertyMetricValue}>{property.projectedYield}%</Text>
                  <Text style={styles.propertyMetricLabel}>Yield</Text>
                </View>
                
                <View style={styles.propertyMetric}>
                  <Text style={styles.propertyMetricValue}>₹{property.minInvestment.toLocaleString()}</Text>
                  <Text style={styles.propertyMetricLabel}>Min Investment</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {renderHeader()}
        {renderPortfolioOverview()}
        {renderQuickActions()}
        {renderRecentProperties()}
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
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  welcomeSection: {
    flex: 1,
  },
  welcomeText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  userName: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  profileButtonText: {
    fontSize: 20,
  },
  portfolioCard: {
    marginHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  portfolioGradient: {
    padding: theme.spacing.xl,
  },
  portfolioTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textInverse,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  portfolioMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
    marginBottom: theme.spacing.xs,
  },
  metricLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  metricDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  seeAllText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.xl,
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: (width - theme.spacing.xl * 3) / 2,
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  quickActionGradient: {
    padding: theme.spacing.lg,
    alignItems: 'center',
    minHeight: 120,
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: theme.spacing.sm,
  },
  quickActionTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textInverse,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  quickActionSubtitle: {
    fontSize: theme.typography.fontSize.xs,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  propertiesScroll: {
    paddingHorizontal: theme.spacing.xl,
  },
  propertyCard: {
    width: 280,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    marginRight: theme.spacing.md,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  propertyImage: {
    width: '100%',
    height: 120,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  propertyImageText: {
    fontSize: 48,
  },
  propertyInfo: {
    padding: theme.spacing.md,
  },
  propertyName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  propertyLocation: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  propertyType: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
    marginBottom: theme.spacing.sm,
  },
  propertyMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  propertyMetric: {
    alignItems: 'center',
  },
  propertyMetricValue: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  propertyMetricLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
});

export default HomeScreen;
