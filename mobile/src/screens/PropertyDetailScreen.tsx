import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { theme } from '../theme';
import CustomButton from '../components/CustomButton';

const { width, height } = Dimensions.get('window');

interface PropertyDetail {
  id: string;
  name: string;
  location: string;
  type: string;
  assetClass: string;
  description: string;
  projectedYield: number;
  minInvestment: number;
  maxInvestment: number;
  totalUnits: number;
  availableUnits: number;
  riskScore: number;
  occupancyRate: number;
  dscr: number;
  ltv: number;
  image: string;
  status: 'ACTIVE' | 'CLOSED' | 'COMING_SOON';
  sponsor: {
    name: string;
    rating: number;
    trackRecord: string;
  };
  financials: {
    totalValue: number;
    annualRent: number;
    operatingExpenses: number;
    netOperatingIncome: number;
  };
  timeline: {
    acquisitionDate: string;
    expectedExit: string;
    distributionFrequency: string;
    nextDistribution: string;
  };
}

const PropertyDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'documents' | 'updates'>('overview');
  const [property, setProperty] = useState<PropertyDetail | null>(null);

  // Mock data - replace with API call
  const mockProperty: PropertyDetail = {
    id: '1',
    name: 'Tech Park Plaza',
    location: 'Bangalore, Karnataka',
    type: 'OFFICE',
    assetClass: 'CORE',
    description: 'A premium Grade A office complex located in the heart of Bangalore\'s tech corridor. The property features modern amenities, sustainable design, and is fully leased to established technology companies.',
    projectedYield: 8.5,
    minInvestment: 50000,
    maxInvestment: 500000,
    totalUnits: 10000,
    availableUnits: 2500,
    riskScore: 25,
    occupancyRate: 95,
    dscr: 1.8,
    ltv: 65,
    image: '🏢',
    status: 'ACTIVE',
    sponsor: {
      name: 'Real Estate Capital Partners',
      rating: 4.8,
      trackRecord: '15+ years, 50+ properties managed',
    },
    financials: {
      totalValue: 500000000,
      annualRent: 45000000,
      operatingExpenses: 9000000,
      netOperatingIncome: 36000000,
    },
    timeline: {
      acquisitionDate: '2020-03-15',
      expectedExit: '2028-03-15',
      distributionFrequency: 'Quarterly',
      nextDistribution: '2024-03-31',
    },
  };

  useEffect(() => {
    // TODO: Fetch property details based on route params
    setProperty(mockProperty);
  }, []);

  if (!property) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore <= 30) return theme.colors.lowRisk;
    if (riskScore <= 60) return theme.colors.mediumRisk;
    return theme.colors.highRisk;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return theme.colors.success;
      case 'COMING_SOON':
        return theme.colors.warning;
      case 'CLOSED':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const handleInvest = () => {
    // TODO: Navigate to investment screen
    console.log('Invest in property:', property.id);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>←</Text>
      </TouchableOpacity>
      
      <View style={styles.headerContent}>
        <Text style={styles.propertyName} numberOfLines={2}>
          {property.name}
        </Text>
        <Text style={styles.propertyLocation}>{property.location}</Text>
        
        <View style={styles.propertyTags}>
          <View style={styles.propertyTag}>
            <Text style={styles.propertyTagText}>{property.type}</Text>
          </View>
          <View style={styles.propertyTag}>
            <Text style={styles.propertyTagText}>{property.assetClass}</Text>
          </View>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(property.status) }
          ]}>
            <Text style={styles.statusText}>{property.status.replace('_', ' ')}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderHeroSection = () => (
    <View style={styles.heroSection}>
      <View style={styles.propertyImage}>
        <Text style={styles.propertyImageText}>{property.image}</Text>
      </View>
      
      <View style={styles.heroMetrics}>
        <View style={styles.heroMetric}>
          <Text style={styles.heroMetricValue}>{property.projectedYield}%</Text>
          <Text style={styles.heroMetricLabel}>Projected Yield</Text>
        </View>
        
        <View style={styles.heroMetric}>
          <Text style={styles.heroMetricValue}>{property.occupancyRate}%</Text>
          <Text style={styles.heroMetricLabel}>Occupancy</Text>
        </View>
        
        <View style={styles.heroMetric}>
          <Text style={styles.heroMetricValue}>{property.riskScore}/100</Text>
          <Text style={styles.heroMetricLabel}>Risk Score</Text>
        </View>
      </View>
    </View>
  );

  const renderInvestmentCard = () => (
    <View style={styles.investmentCard}>
      <LinearGradient
        colors={['#2563EB', '#1D4ED8']}
        style={styles.investmentGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.investmentTitle}>Investment Details</Text>
        
        <View style={styles.investmentMetrics}>
          <View style={styles.investmentMetric}>
            <Text style={styles.investmentMetricLabel}>Min Investment</Text>
            <Text style={styles.investmentMetricValue}>
              {formatCurrency(property.minInvestment)}
            </Text>
          </View>
          
          <View style={styles.investmentMetric}>
            <Text style={styles.investmentMetricLabel}>Available Units</Text>
            <Text style={styles.investmentMetricValue}>
              {property.availableUnits.toLocaleString()}
            </Text>
          </View>
          
          <View style={styles.investmentMetric}>
            <Text style={styles.investmentMetricLabel}>Total Units</Text>
            <Text style={styles.investmentMetricValue}>
              {property.totalUnits.toLocaleString()}
            </Text>
          </View>
        </View>

        <CustomButton
          title="Invest Now"
          onPress={handleInvest}
          variant="secondary"
          fullWidth
          style={styles.investButton}
        />
      </LinearGradient>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      {[
        { key: 'overview', label: 'Overview' },
        { key: 'financials', label: 'Financials' },
        { key: 'documents', label: 'Documents' },
        { key: 'updates', label: 'Updates' },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[styles.tab, activeTab === tab.key && styles.activeTab]}
          onPress={() => setActiveTab(tab.key as any)}
        >
          <Text style={[
            styles.tabText,
            activeTab === tab.key && styles.activeTabText
          ]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverview = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Property Description</Text>
        <Text style={styles.descriptionText}>{property.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Key Metrics</Text>
        <View style={styles.metricsGrid}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>DSCR</Text>
            <Text style={styles.metricValue}>{property.dscr}</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>LTV</Text>
            <Text style={styles.metricValue}>{property.ltv}%</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Risk Score</Text>
            <View style={styles.riskScoreContainer}>
              <View style={styles.riskScoreBar}>
                <View 
                  style={[
                    styles.riskScoreFill, 
                    { 
                      width: `${property.riskScore}%`,
                      backgroundColor: getRiskColor(property.riskScore)
                    }
                  ]} 
                />
              </View>
              <Text style={styles.riskScoreValue}>{property.riskScore}/100</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sponsor Information</Text>
        <View style={styles.sponsorCard}>
          <Text style={styles.sponsorName}>{property.sponsor.name}</Text>
          <Text style={styles.sponsorRating}>Rating: {property.sponsor.rating}/5</Text>
          <Text style={styles.sponsorTrackRecord}>{property.sponsor.trackRecord}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Timeline</Text>
        <View style={styles.timelineGrid}>
          <View style={styles.timelineItem}>
            <Text style={styles.timelineLabel}>Acquisition Date</Text>
            <Text style={styles.timelineValue}>{formatDate(property.timeline.acquisitionDate)}</Text>
          </View>
          <View style={styles.timelineItem}>
            <Text style={styles.timelineLabel}>Expected Exit</Text>
            <Text style={styles.timelineValue}>{formatDate(property.timeline.expectedExit)}</Text>
          </View>
          <View style={styles.timelineItem}>
            <Text style={styles.timelineLabel}>Distribution Frequency</Text>
            <Text style={styles.timelineValue}>{property.timeline.distributionFrequency}</Text>
          </View>
          <View style={styles.timelineItem}>
            <Text style={styles.timelineLabel}>Next Distribution</Text>
            <Text style={styles.timelineValue}>{formatDate(property.timeline.nextDistribution)}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderFinancials = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Financial Overview</Text>
        <View style={styles.financialCard}>
          <View style={styles.financialItem}>
            <Text style={styles.financialLabel}>Total Property Value</Text>
            <Text style={styles.financialValue}>
              {formatCurrency(property.financials.totalValue)}
            </Text>
          </View>
          <View style={styles.financialItem}>
            <Text style={styles.financialLabel}>Annual Rent</Text>
            <Text style={styles.financialValue}>
              {formatCurrency(property.financials.annualRent)}
            </Text>
          </View>
          <View style={styles.financialItem}>
            <Text style={styles.financialLabel}>Operating Expenses</Text>
            <Text style={styles.financialValue}>
              {formatCurrency(property.financials.operatingExpenses)}
            </Text>
          </View>
          <View style={styles.financialItem}>
            <Text style={styles.financialLabel}>Net Operating Income</Text>
            <Text style={styles.financialValue}>
              {formatCurrency(property.financials.netOperatingIncome)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Investment Analysis</Text>
        <View style={styles.analysisGrid}>
          <View style={styles.analysisItem}>
            <Text style={styles.analysisLabel}>Projected Yield</Text>
            <Text style={styles.analysisValue}>{property.projectedYield}%</Text>
          </View>
          <View style={styles.analysisItem}>
            <Text style={styles.analysisLabel}>Occupancy Rate</Text>
            <Text style={styles.analysisValue}>{property.occupancyRate}%</Text>
          </View>
          <View style={styles.analysisItem}>
            <Text style={styles.analysisLabel}>DSCR</Text>
            <Text style={styles.analysisValue}>{property.dscr}</Text>
          </View>
          <View style={styles.analysisItem}>
            <Text style={styles.analysisLabel}>LTV</Text>
            <Text style={styles.analysisValue}>{property.ltv}%</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderDocuments = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Documents</Text>
        <View style={styles.documentsList}>
          <TouchableOpacity style={styles.documentItem}>
            <Text style={styles.documentIcon}>📄</Text>
            <View style={styles.documentInfo}>
              <Text style={styles.documentTitle}>Investment Memorandum</Text>
              <Text style={styles.documentDescription}>Detailed property analysis and investment terms</Text>
            </View>
            <Text style={styles.documentAction}>View</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.documentItem}>
            <Text style={styles.documentIcon}>📊</Text>
            <View style={styles.documentInfo}>
              <Text style={styles.documentTitle}>Financial Model</Text>
              <Text style={styles.documentDescription}>Detailed financial projections and analysis</Text>
            </View>
            <Text style={styles.documentAction}>View</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.documentItem}>
            <Text style={styles.documentIcon}>🏗️</Text>
            <View style={styles.documentInfo}>
              <Text style={styles.documentTitle}>Property Photos</Text>
              <Text style={styles.documentDescription}>High-quality images of the property</Text>
            </View>
            <Text style={styles.documentAction}>View</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderUpdates = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Updates</Text>
        <View style={styles.updatesList}>
          <View style={styles.updateItem}>
            <Text style={styles.updateDate}>Jan 15, 2024</Text>
            <Text style={styles.updateTitle}>Quarterly Distribution Announced</Text>
            <Text style={styles.updateDescription}>
              Q4 2023 distribution of ₹2.50 per unit has been announced and will be credited on March 31, 2024.
            </Text>
          </View>
          
          <View style={styles.updateItem}>
            <Text style={styles.updateDate}>Jan 10, 2024</Text>
            <Text style={styles.updateTitle}>New Tenant Signed</Text>
            <Text style={styles.updateDescription}>
              TechCorp Solutions has signed a 5-year lease for 2,000 sq ft, increasing occupancy to 95%.
            </Text>
          </View>
          
          <View style={styles.updateItem}>
            <Text style={styles.updateDate}>Jan 5, 2024</Text>
            <Text style={styles.updateTitle}>Property Valuation Update</Text>
            <Text style={styles.updateDescription}>
              Annual property valuation completed. NAV increased by 3.2% to ₹5,200 per unit.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'financials':
        return renderFinancials();
      case 'documents':
        return renderDocuments();
      case 'updates':
        return renderUpdates();
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.primary} />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderHeader()}
        {renderHeroSection()}
        {renderInvestmentCard()}
        {renderTabs()}
        {renderTabContent()}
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
    backgroundColor: theme.colors.primary,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  backButtonText: {
    fontSize: 20,
    color: theme.colors.textInverse,
  },
  headerContent: {
    alignItems: 'center',
  },
  propertyName: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  propertyLocation: {
    fontSize: theme.typography.fontSize.base,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  propertyTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  propertyTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    marginHorizontal: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  propertyTagText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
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
    textTransform: 'capitalize',
  },
  heroSection: {
    paddingHorizontal: theme.spacing.xl,
    marginTop: -theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  propertyImage: {
    width: '100%',
    height: 200,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.lg,
  },
  propertyImageText: {
    fontSize: 80,
  },
  heroMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroMetric: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    marginHorizontal: theme.spacing.xs,
    ...theme.shadows.sm,
  },
  heroMetricValue: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  heroMetricLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  investmentCard: {
    marginHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  investmentGradient: {
    padding: theme.spacing.xl,
  },
  investmentTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textInverse,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  investmentMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
  },
  investmentMetric: {
    flex: 1,
    alignItems: 'center',
  },
  investmentMetricLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  investmentMetricValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
    textAlign: 'center',
  },
  investButton: {
    backgroundColor: theme.colors.textInverse,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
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
  tabContent: {
    paddingHorizontal: theme.spacing.xl,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  descriptionText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.base,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  metricLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  metricValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  riskScoreContainer: {
    alignItems: 'center',
  },
  riskScoreBar: {
    width: '100%',
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    marginBottom: theme.spacing.xs,
  },
  riskScoreFill: {
    height: '100%',
    borderRadius: 3,
  },
  riskScoreValue: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  sponsorCard: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  sponsorName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  sponsorRating: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  sponsorTrackRecord: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  timelineGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timelineItem: {
    width: '48%',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  timelineLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  timelineValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  financialCard: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  financialItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  financialLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  financialValue: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  analysisGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  analysisItem: {
    width: '48%',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  analysisLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  analysisValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  documentsList: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  documentIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  documentDescription: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  documentAction: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  updatesList: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  updateItem: {
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  updateDate: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  updateTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  updateDescription: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.sm,
  },
});

export default PropertyDetailScreen;
