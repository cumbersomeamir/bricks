import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../theme';
import CustomButton from '../components/CustomButton';

const { width } = Dimensions.get('window');

interface Property {
  id: string;
  name: string;
  location: string;
  type: string;
  assetClass: string;
  projectedYield: number;
  minInvestment: number;
  totalUnits: number;
  availableUnits: number;
  image: string;
  status: string;
  riskTier: string;
  projectedExit: string;
}

interface FilterOption {
  id: string;
  label: string;
  value: string;
}

const ExploreScreen: React.FC = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);

  const propertyTypes: FilterOption[] = [
    { id: 'office', label: 'Office', value: 'Office' },
    { id: 'retail', label: 'Retail', value: 'Retail' },
    { id: 'warehouse', label: 'Warehouse', value: 'Warehouse' },
    { id: 'residential', label: 'Residential', value: 'Residential' },
    { id: 'hospitality', label: 'Hospitality', value: 'Hospitality' },
  ];

  const assetClasses: FilterOption[] = [
    { id: 'core', label: 'Core', value: 'Core' },
    { id: 'core-plus', label: 'Core+', value: 'Core+' },
    { id: 'value-add', label: 'Value Add', value: 'Value Add' },
    { id: 'opportunistic', label: 'Opportunistic', value: 'Opportunistic' },
  ];

  const riskTiers: FilterOption[] = [
    { id: 'low', label: 'Low Risk', value: 'Low' },
    { id: 'medium', label: 'Medium Risk', value: 'Medium' },
    { id: 'high', label: 'High Risk', value: 'High' },
  ];

  // Mock data - replace with API calls
  const mockProperties: Property[] = [
    {
      id: '1',
      name: 'Tech Park Plaza',
      location: 'Bangalore, Karnataka',
      type: 'Office',
      assetClass: 'Core+',
      projectedYield: 8.5,
      minInvestment: 50000,
      totalUnits: 1000,
      availableUnits: 150,
      image: '🏢',
      status: 'Open',
      riskTier: 'Low',
      projectedExit: '2028',
    },
    {
      id: '2',
      name: 'Retail Mall Complex',
      location: 'Mumbai, Maharashtra',
      type: 'Retail',
      assetClass: 'Core',
      projectedYield: 7.2,
      minInvestment: 75000,
      totalUnits: 800,
      availableUnits: 200,
      image: '🛍️',
      status: 'Open',
      riskTier: 'Low',
      projectedExit: '2027',
    },
    {
      id: '3',
      name: 'Warehouse Hub',
      location: 'Pune, Maharashtra',
      type: 'Warehouse',
      assetClass: 'Value Add',
      projectedYield: 9.1,
      minInvestment: 60000,
      totalUnits: 600,
      availableUnits: 100,
      image: '🏭',
      status: 'Open',
      riskTier: 'Medium',
      projectedExit: '2029',
    },
    {
      id: '4',
      name: 'Luxury Apartments',
      location: 'Delhi, NCR',
      type: 'Residential',
      assetClass: 'Opportunistic',
      projectedYield: 12.5,
      minInvestment: 100000,
      totalUnits: 400,
      availableUnits: 50,
      image: '🏠',
      status: 'Open',
      riskTier: 'High',
      projectedExit: '2030',
    },
    {
      id: '5',
      name: 'Business Hotel',
      location: 'Hyderabad, Telangana',
      type: 'Hospitality',
      assetClass: 'Value Add',
      projectedYield: 10.2,
      minInvestment: 80000,
      totalUnits: 300,
      availableUnits: 75,
      image: '🏨',
      status: 'Open',
      riskTier: 'Medium',
      projectedExit: '2028',
    },
  ];

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [searchQuery, selectedFilters, properties]);

  const loadProperties = async () => {
    // TODO: Replace with actual API call
    setProperties(mockProperties);
  };

  const filterProperties = () => {
    let filtered = properties;

    // Search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(property =>
        property.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.type.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filters
    if (selectedFilters.length > 0) {
      filtered = filtered.filter(property => {
        return selectedFilters.some(filter => {
          const [category, value] = filter.split(':');
          switch (category) {
            case 'type':
              return property.type === value;
            case 'assetClass':
              return property.assetClass === value;
            case 'riskTier':
              return property.riskTier === value;
            default:
              return false;
          }
        });
      });
    }

    setFilteredProperties(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProperties();
    setRefreshing(false);
  };

  const toggleFilter = (filter: string) => {
    setSelectedFilters(prev => {
      if (prev.includes(filter)) {
        return prev.filter(f => f !== filter);
      } else {
        return [...prev, filter];
      }
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters([]);
    setSearchQuery('');
  };

  const handlePropertyPress = (property: Property) => {
    navigation.navigate('PropertyDetail' as never, { propertyId: property.id } as never);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Explore Properties</Text>
      <Text style={styles.subtitle}>Discover investment opportunities</Text>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search properties, locations, types..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={theme.colors.textTertiary}
        />
      </View>
    </View>
  );

  const renderFilters = () => (
    <View style={styles.filtersSection}>
      <View style={styles.filtersHeader}>
        <Text style={styles.filtersTitle}>Filters</Text>
        {selectedFilters.length > 0 && (
          <TouchableOpacity onPress={clearAllFilters}>
            <Text style={styles.clearFiltersText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Property Types */}
      <View style={styles.filterGroup}>
        <Text style={styles.filterGroupTitle}>Property Type</Text>
        <View style={styles.filterChips}>
          {propertyTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.filterChip,
                selectedFilters.includes(`type:${type.value}`) && styles.filterChipActive
              ]}
              onPress={() => toggleFilter(`type:${type.value}`)}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilters.includes(`type:${type.value}`) && styles.filterChipTextActive
              ]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Asset Classes */}
      <View style={styles.filterGroup}>
        <Text style={styles.filterGroupTitle}>Asset Class</Text>
        <View style={styles.filterChips}>
          {assetClasses.map((assetClass) => (
            <TouchableOpacity
              key={assetClass.id}
              style={[
                styles.filterChip,
                selectedFilters.includes(`assetClass:${assetClass.value}`) && styles.filterChipActive
              ]}
              onPress={() => toggleFilter(`assetClass:${assetClass.value}`)}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilters.includes(`assetClass:${assetClass.value}`) && styles.filterChipTextActive
              ]}>
                {assetClass.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Risk Tiers */}
      <View style={styles.filterGroup}>
        <Text style={styles.filterGroupTitle}>Risk Level</Text>
        <View style={styles.filterChips}>
          {riskTiers.map((risk) => (
            <TouchableOpacity
              key={risk.id}
              style={[
                styles.filterChip,
                selectedFilters.includes(`riskTier:${risk.value}`) && styles.filterChipActive
              ]}
              onPress={() => toggleFilter(`riskTier:${risk.value}`)}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilters.includes(`riskTier:${risk.value}`) && styles.filterChipTextActive
              ]}>
                {risk.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderPropertyCard = (property: Property) => (
    <TouchableOpacity
      key={property.id}
      style={styles.propertyCard}
      onPress={() => handlePropertyPress(property)}
    >
      <View style={styles.propertyHeader}>
        <View style={styles.propertyImage}>
          <Text style={styles.propertyImageText}>{property.image}</Text>
        </View>
        <View style={styles.propertyInfo}>
          <Text style={styles.propertyName}>{property.name}</Text>
          <Text style={styles.propertyLocation}>{property.location}</Text>
          <View style={styles.propertyMeta}>
            <Text style={styles.propertyType}>{property.type}</Text>
            <Text style={styles.propertyAssetClass}>{property.assetClass}</Text>
          </View>
        </View>
        <View style={styles.propertyStatus}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: property.status === 'Open' ? theme.colors.success : theme.colors.warning }
          ]}>
            <Text style={styles.statusText}>{property.status}</Text>
          </View>
        </View>
      </View>

      <View style={styles.propertyMetrics}>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{property.projectedYield}%</Text>
          <Text style={styles.metricLabel}>Projected Yield</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>₹{property.minInvestment.toLocaleString()}</Text>
          <Text style={styles.metricLabel}>Min Investment</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{property.availableUnits}</Text>
          <Text style={styles.metricLabel}>Available Units</Text>
        </View>
      </View>

      <View style={styles.propertyFooter}>
        <View style={styles.riskBadge}>
          <Text style={[
            styles.riskText,
            { color: property.riskTier === 'Low' ? theme.colors.success : 
                     property.riskTier === 'Medium' ? theme.colors.warning : theme.colors.error }
          ]}>
            {property.riskTier} Risk
          </Text>
        </View>
        <Text style={styles.exitText}>Exit: {property.projectedExit}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderPropertiesList = () => (
    <View style={styles.propertiesSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Properties ({filteredProperties.length})
        </Text>
      </View>

      {filteredProperties.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>🔍</Text>
          <Text style={styles.emptyStateTitle}>No properties found</Text>
          <Text style={styles.emptyStateSubtitle}>
            Try adjusting your search or filters
          </Text>
        </View>
      ) : (
        filteredProperties.map(renderPropertyCard)
      )}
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
        {renderSearchBar()}
        {renderFilters()}
        {renderPropertiesList()}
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
  searchContainer: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text,
  },
  filtersSection: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  filtersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  filtersTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  clearFiltersText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  filterGroup: {
    marginBottom: theme.spacing.lg,
  },
  filterGroupTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  filterChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  filterChipTextActive: {
    color: theme.colors.textInverse,
  },
  propertiesSection: {
    paddingHorizontal: theme.spacing.xl,
  },
  sectionHeader: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  propertyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  propertyHeader: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  propertyImage: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.base,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  propertyImageText: {
    fontSize: 24,
  },
  propertyInfo: {
    flex: 1,
  },
  propertyName: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  propertyLocation: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  propertyMeta: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  propertyType: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  propertyAssetClass: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.secondary,
    backgroundColor: theme.colors.secondaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  propertyStatus: {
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
  propertyMetrics: {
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
    fontSize: theme.typography.fontSize.lg,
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
    height: 40,
    backgroundColor: theme.colors.border,
  },
  propertyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  riskBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.surface,
  },
  riskText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
  },
  exitText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing['3xl'],
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.md,
  },
  emptyStateTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});

export default ExploreScreen;
