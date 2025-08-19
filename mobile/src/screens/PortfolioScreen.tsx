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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../theme';
import CustomButton from '../components/CustomButton';

const { width } = Dimensions.get('window');

interface PortfolioSummary {
  totalValue: number;
  totalInvested: number;
  totalReturn: number;
  totalReturnPercentage: number;
  monthlyIncome: number;
  yearlyIncome: number;
  activeInvestments: number;
  totalUnits: number;
}

interface Investment {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyType: string;
  location: string;
  units: number;
  investedAmount: number;
  currentValue: number;
  totalReturn: number;
  returnPercentage: number;
  monthlyIncome: number;
  status: string;
  investmentDate: string;
  projectedExit: string;
  image: string;
}

interface Distribution {
  id: string;
  propertyId: string;
  propertyName: string;
  amount: number;
  date: string;
  type: string;
  status: string;
}

const PortfolioScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'investments' | 'distributions'>('overview');
  const [portfolioSummary, setPortfolioSummary] = useState<PortfolioSummary>({
    totalValue: 0,
    totalInvested: 0,
    totalReturn: 0,
    totalReturnPercentage: 0,
    monthlyIncome: 0,
    yearlyIncome: 0,
    activeInvestments: 0,
    totalUnits: 0,
  });
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);

  // Mock data - replace with API calls
  const mockInvestments: Investment[] = [
    {
      id: '1',
      propertyId: '1',
      propertyName: 'Tech Park Plaza',
      propertyType: 'Office',
      location: 'Bangalore, KA',
      units: 25,
      investedAmount: 1250000,
      currentValue: 1350000,
      totalReturn: 100000,
      returnPercentage: 8.0,
      monthlyIncome: 8500,
      status: 'Active',
      investmentDate: '2023-01-15',
      projectedExit: '2028',
      image: '🏢',
    },
    {
      id: '2',
      propertyId: '2',
      propertyName: 'Retail Mall Complex',
      propertyType: 'Retail',
      location: 'Mumbai, MH',
      units: 15,
      investedAmount: 1125000,
      currentValue: 1180000,
      totalReturn: 55000,
      returnPercentage: 4.9,
      monthlyIncome: 6750,
      status: 'Active',
      investmentDate: '2023-03-20',
      projectedExit: '2027',
      image: '🛍️',
    },
    {
      id: '3',
      propertyId: '3',
      propertyName: 'Warehouse Hub',
      propertyType: 'Warehouse',
      location: 'Pune, MH',
      units: 20,
      investedAmount: 1200000,
      currentValue: 1320000,
      totalReturn: 120000,
      returnPercentage: 10.0,
      monthlyIncome: 9000,
      status: 'Active',
      investmentDate: '2023-02-10',
      projectedExit: '2029',
      image: '🏭',
    },
  ];

  const mockDistributions: Distribution[] = [
    {
      id: '1',
      propertyId: '1',
      propertyName: 'Tech Park Plaza',
      amount: 25500,
      date: '2024-01-15',
      type: 'Quarterly',
      status: 'Paid',
    },
    {
      id: '2',
      propertyId: '2',
      propertyName: 'Retail Mall Complex',
      amount: 20250,
      date: '2024-01-15',
      type: 'Quarterly',
      status: 'Paid',
    },
    {
      id: '3',
      propertyId: '3',
      propertyName: 'Warehouse Hub',
      amount: 27000,
      date: '2024-01-15',
      type: 'Quarterly',
      status: 'Paid',
    },
    {
      id: '4',
      propertyId: '1',
      propertyName: 'Tech Park Plaza',
      amount: 25500,
      date: '2023-10-15',
      type: 'Quarterly',
      status: 'Paid',
    },
  ];

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    // TODO: Replace with actual API calls
    setInvestments(mockInvestments);
    setDistributions(mockDistributions);

    // Calculate portfolio summary
    const totalInvested = mockInvestments.reduce((sum, inv) => sum + inv.investedAmount, 0);
    const totalValue = mockInvestments.reduce((sum, inv) => sum + inv.currentValue, 0);
    const totalReturn = totalValue - totalInvested;
    const totalReturnPercentage = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;
    const monthlyIncome = mockInvestments.reduce((sum, inv) => sum + inv.monthlyIncome, 0);
    const yearlyIncome = monthlyIncome * 12;
    const activeInvestments = mockInvestments.filter(inv => inv.status === 'Active').length;
    const totalUnits = mockInvestments.reduce((sum, inv) => sum + inv.units, 0);

    setPortfolioSummary({
      totalValue,
      totalInvested,
      totalReturn,
      totalReturnPercentage,
      monthlyIncome,
      yearlyIncome,
      activeInvestments,
      totalUnits,
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPortfolioData();
    setRefreshing(false);
  };

  const handleInvestmentPress = (investment: Investment) => {
    navigation.navigate('PropertyDetail' as never, { propertyId: investment.propertyId } as never);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Portfolio</Text>
      <Text style={styles.subtitle}>Track your investments</Text>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
        onPress={() => setActiveTab('overview')}
      >
        <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
          Overview
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'investments' && styles.activeTab]}
        onPress={() => setActiveTab('investments')}
      >
        <Text style={[styles.tabText, activeTab === 'investments' && styles.activeTabText]}>
          Investments
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'distributions' && styles.activeTab]}
        onPress={() => setActiveTab('distributions')}
      >
        <Text style={[styles.tabText, activeTab === 'distributions' && styles.activeTabText]}>
          Distributions
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderOverview = () => (
    <View style={styles.overviewSection}>
      {/* Portfolio Summary Card */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Portfolio Summary</Text>
        
        <View style={styles.summaryMetrics}>
          <View style={styles.summaryMetric}>
            <Text style={styles.summaryMetricValue}>₹{portfolioSummary.totalValue.toLocaleString()}</Text>
            <Text style={styles.summaryMetricLabel}>Total Value</Text>
          </View>
          
          <View style={styles.summaryMetric}>
            <Text style={styles.summaryMetricValue}>₹{portfolioSummary.totalReturn.toLocaleString()}</Text>
            <Text style={styles.summaryMetricLabel}>Total Return</Text>
          </View>
          
          <View style={styles.summaryMetric}>
            <Text style={styles.summaryMetricValue}>{portfolioSummary.totalReturnPercentage.toFixed(1)}%</Text>
            <Text style={styles.summaryMetricLabel}>Return %</Text>
          </View>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryDetails}>
          <View style={styles.summaryDetail}>
            <Text style={styles.summaryDetailLabel}>Total Invested</Text>
            <Text style={styles.summaryDetailValue}>₹{portfolioSummary.totalInvested.toLocaleString()}</Text>
          </View>
          
          <View style={styles.summaryDetail}>
            <Text style={styles.summaryDetailLabel}>Monthly Income</Text>
            <Text style={styles.summaryDetailValue}>₹{portfolioSummary.monthlyIncome.toLocaleString()}</Text>
          </View>
          
          <View style={styles.summaryDetail}>
            <Text style={styles.summaryDetailLabel}>Yearly Income</Text>
            <Text style={styles.summaryDetailValue}>₹{portfolioSummary.yearlyIncome.toLocaleString()}</Text>
          </View>
          
          <View style={styles.summaryDetail}>
            <Text style={styles.summaryDetailLabel}>Active Investments</Text>
            <Text style={styles.summaryDetailValue}>{portfolioSummary.activeInvestments}</Text>
          </View>
          
          <View style={styles.summaryDetail}>
            <Text style={styles.summaryDetailLabel}>Total Units</Text>
            <Text style={styles.summaryDetailValue}>{portfolioSummary.totalUnits}</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity style={styles.quickActionCard}>
            <Text style={styles.quickActionIcon}>🔍</Text>
            <Text style={styles.quickActionTitle}>Explore More</Text>
            <Text style={styles.quickActionSubtitle}>Find new properties</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.quickActionCard}>
            <Text style={styles.quickActionIcon}>💰</Text>
            <Text style={styles.quickActionTitle}>Add Funds</Text>
            <Text style={styles.quickActionSubtitle}>Top up wallet</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.quickActionCard}>
            <Text style={styles.quickActionTitle}>Trade Units</Text>
            <Text style={styles.quickActionSubtitle}>Buy/sell on market</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.quickActionCard}>
            <Text style={styles.quickActionIcon}>📊</Text>
            <Text style={styles.quickActionTitle}>Analytics</Text>
            <Text style={styles.quickActionSubtitle}>Detailed reports</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderInvestments = () => (
    <View style={styles.investmentsSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your Investments ({investments.length})</Text>
      </View>

      {investments.map((investment) => (
        <TouchableOpacity
          key={investment.id}
          style={styles.investmentCard}
          onPress={() => handleInvestmentPress(investment)}
        >
          <View style={styles.investmentHeader}>
            <View style={styles.investmentImage}>
              <Text style={styles.investmentImageText}>{investment.image}</Text>
            </View>
            <View style={styles.investmentInfo}>
              <Text style={styles.investmentName}>{investment.propertyName}</Text>
              <Text style={styles.investmentLocation}>{investment.location}</Text>
              <View style={styles.investmentMeta}>
                <Text style={styles.investmentType}>{investment.propertyType}</Text>
                <Text style={styles.investmentUnits}>{investment.units} units</Text>
              </View>
            </View>
            <View style={styles.investmentStatus}>
              <View style={[
                styles.statusBadge,
                { backgroundColor: investment.status === 'Active' ? theme.colors.success : theme.colors.warning }
              ]}>
                <Text style={styles.statusText}>{investment.status}</Text>
              </View>
            </View>
          </View>

          <View style={styles.investmentMetrics}>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>₹{investment.currentValue.toLocaleString()}</Text>
              <Text style={styles.metricLabel}>Current Value</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{investment.returnPercentage.toFixed(1)}%</Text>
              <Text style={styles.metricLabel}>Return</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>₹{investment.monthlyIncome.toLocaleString()}</Text>
              <Text style={styles.metricLabel}>Monthly Income</Text>
            </View>
          </View>

          <View style={styles.investmentFooter}>
            <Text style={styles.investmentDate}>Invested: {investment.investmentDate}</Text>
            <Text style={styles.projectedExit}>Exit: {investment.projectedExit}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderDistributions = () => (
    <View style={styles.distributionsSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Distributions ({distributions.length})</Text>
      </View>

      {distributions.map((distribution) => (
        <View key={distribution.id} style={styles.distributionCard}>
          <View style={styles.distributionHeader}>
            <View style={styles.distributionInfo}>
              <Text style={styles.distributionPropertyName}>{distribution.propertyName}</Text>
              <Text style={styles.distributionDate}>{distribution.date}</Text>
            </View>
            <View style={styles.distributionAmount}>
              <Text style={styles.amountValue}>₹{distribution.amount.toLocaleString()}</Text>
              <Text style={styles.amountLabel}>{distribution.type}</Text>
            </View>
          </View>

          <View style={styles.distributionFooter}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: distribution.status === 'Paid' ? theme.colors.success : theme.colors.warning }
            ]}>
              <Text style={styles.statusText}>{distribution.status}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'investments':
        return renderInvestments();
      case 'distributions':
        return renderDistributions();
      default:
        return renderOverview();
    }
  };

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
        {renderTabs()}
        {renderContent()}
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
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    alignItems: 'center',
  },
  title: {
    fontSize: theme.typography.fontSize['3xl'],
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.border,
  },
  activeTab: {
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  activeTabText: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  overviewSection: {
    paddingHorizontal: theme.spacing.xl,
  },
  summaryCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  summaryTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  summaryMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
  },
  summaryMetric: {
    flex: 1,
    alignItems: 'center',
  },
  summaryMetricValue: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  summaryMetricLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
  },
  summaryDetails: {
    gap: theme.spacing.md,
  },
  summaryDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryDetailLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  summaryDetailValue: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  quickActionsSection: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: (width - theme.spacing.xl * 3) / 2,
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    marginBottom: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  quickActionIcon: {
    fontSize: 24,
    marginBottom: theme.spacing.sm,
  },
  quickActionTitle: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  quickActionSubtitle: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  investmentsSection: {
    paddingHorizontal: theme.spacing.xl,
  },
  distributionsSection: {
    paddingHorizontal: theme.spacing.xl,
  },
  sectionHeader: {
    marginBottom: theme.spacing.lg,
  },
  investmentCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  investmentHeader: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  investmentImage: {
    width: 50,
    height: 50,
    borderRadius: theme.borderRadius.base,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  investmentImageText: {
    fontSize: 20,
  },
  investmentInfo: {
    flex: 1,
  },
  investmentName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  investmentLocation: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  investmentMeta: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  investmentType: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  investmentUnits: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.secondary,
    backgroundColor: theme.colors.secondaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  investmentStatus: {
    alignItems: 'flex-end',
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
  investmentMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  metricLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  metricDivider: {
    width: 1,
    height: 30,
    backgroundColor: theme.colors.border,
  },
  investmentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  investmentDate: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  projectedExit: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  distributionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  distributionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  distributionInfo: {
    flex: 1,
  },
  distributionPropertyName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  distributionDate: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  distributionAmount: {
    alignItems: 'flex-end',
  },
  amountValue: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  amountLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  distributionFooter: {
    alignItems: 'flex-end',
  },
});

export default PortfolioScreen;

