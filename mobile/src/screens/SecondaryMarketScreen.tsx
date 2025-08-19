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
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../theme';
import CustomButton from '../components/CustomButton';

const { width } = Dimensions.get('window');

interface MarketOrder {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyType: string;
  location: string;
  side: 'BUY' | 'SELL';
  units: number;
  pricePerUnit: number;
  totalValue: number;
  status: string;
  createdAt: string;
  expiresAt: string;
  image: string;
}

interface OrderBook {
  propertyId: string;
  propertyName: string;
  buyOrders: MarketOrder[];
  sellOrders: MarketOrder[];
  lastTradePrice: number;
  priceChange: number;
  priceChangePercentage: number;
  totalVolume: number;
}

const SecondaryMarketScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'market' | 'my-orders' | 'trade-history'>('market');
  const [searchQuery, setSearchQuery] = useState('');
  const [orderBooks, setOrderBooks] = useState<OrderBook[]>([]);
  const [myOrders, setMyOrders] = useState<MarketOrder[]>([]);
  const [tradeHistory, setTradeHistory] = useState<any[]>([]);

  // Mock data - replace with API calls
  const mockOrderBooks: OrderBook[] = [
    {
      propertyId: '1',
      propertyName: 'Tech Park Plaza',
      buyOrders: [
        { id: 'b1', propertyId: '1', propertyName: 'Tech Park Plaza', propertyType: 'Office', location: 'Bangalore, KA', side: 'BUY', units: 10, pricePerUnit: 52000, totalValue: 520000, status: 'Active', createdAt: '2024-01-20', expiresAt: '2024-02-20', image: '🏢' },
        { id: 'b2', propertyId: '1', propertyName: 'Tech Park Plaza', propertyType: 'Office', location: 'Bangalore, KA', side: 'BUY', units: 15, pricePerUnit: 51500, totalValue: 772500, status: 'Active', createdAt: '2024-01-19', expiresAt: '2024-02-19', image: '🏢' },
        { id: 'b3', propertyId: '1', propertyName: 'Tech Park Plaza', propertyType: 'Office', location: 'Bangalore, KA', side: 'BUY', units: 20, pricePerUnit: 51000, totalValue: 1020000, status: 'Active', createdAt: '2024-01-18', expiresAt: '2024-02-18', image: '🏢' },
      ],
      sellOrders: [
        { id: 's1', propertyId: '1', propertyName: 'Tech Park Plaza', propertyType: 'Office', location: 'Bangalore, KA', side: 'SELL', units: 12, pricePerUnit: 53000, totalValue: 636000, status: 'Active', createdAt: '2024-01-20', expiresAt: '2024-02-20', image: '🏢' },
        { id: 's2', propertyId: '1', propertyName: 'Tech Park Plaza', propertyType: 'Office', location: 'Bangalore, KA', side: 'SELL', units: 8, pricePerUnit: 53500, totalValue: 428000, status: 'Active', createdAt: '2024-01-19', expiresAt: '2024-02-19', image: '🏢' },
        { id: 's3', propertyId: '1', propertyName: 'Tech Park Plaza', propertyType: 'Office', location: 'Bangalore, KA', side: 'SELL', units: 25, pricePerUnit: 54000, totalValue: 1350000, status: 'Active', createdAt: '2024-01-18', expiresAt: '2024-02-18', image: '🏢' },
      ],
      lastTradePrice: 52500,
      priceChange: 500,
      priceChangePercentage: 0.96,
      totalVolume: 150,
    },
    {
      propertyId: '2',
      propertyName: 'Retail Mall Complex',
      buyOrders: [
        { id: 'b4', propertyId: '2', propertyName: 'Retail Mall Complex', propertyType: 'Retail', location: 'Mumbai, MH', side: 'BUY', units: 5, pricePerUnit: 78000, totalValue: 390000, status: 'Active', createdAt: '2024-01-20', expiresAt: '2024-02-20', image: '🛍️' },
        { id: 'b5', propertyId: '2', propertyName: 'Retail Mall Complex', propertyType: 'Retail', location: 'Mumbai, MH', side: 'BUY', units: 10, pricePerUnit: 77500, totalValue: 775000, status: 'Active', createdAt: '2024-01-19', expiresAt: '2024-02-19', image: '🛍️' },
      ],
      sellOrders: [
        { id: 's4', propertyId: '2', propertyName: 'Retail Mall Complex', propertyType: 'Retail', location: 'Mumbai, MH', side: 'SELL', units: 8, pricePerUnit: 78500, totalValue: 628000, status: 'Active', createdAt: '2024-01-20', expiresAt: '2024-02-20', image: '🛍️' },
        { id: 's5', propertyId: '2', propertyName: 'Retail Mall Complex', propertyType: 'Retail', location: 'Mumbai, MH', side: 'SELL', units: 15, pricePerUnit: 79000, totalValue: 1185000, status: 'Active', createdAt: '2024-01-19', expiresAt: '2024-02-19', image: '🛍️' },
      ],
      lastTradePrice: 78000,
      priceChange: -200,
      priceChangePercentage: -0.26,
      totalVolume: 80,
    },
  ];

  const mockMyOrders: MarketOrder[] = [
    {
      id: 'my1',
      propertyId: '1',
      propertyName: 'Tech Park Plaza',
      propertyType: 'Office',
      location: 'Bangalore, KA',
      side: 'BUY',
      units: 10,
      pricePerUnit: 52000,
      totalValue: 520000,
      status: 'Active',
      createdAt: '2024-01-20',
      expiresAt: '2024-02-20',
      image: '🏢',
    },
    {
      id: 'my2',
      propertyId: '2',
      propertyName: 'Retail Mall Complex',
      propertyType: 'Retail',
      location: 'Mumbai, MH',
      side: 'SELL',
      units: 5,
      pricePerUnit: 78500,
      totalValue: 392500,
      status: 'Active',
      createdAt: '2024-01-19',
      expiresAt: '2024-02-19',
      image: '🛍️',
    },
  ];

  const mockTradeHistory = [
    {
      id: 't1',
      propertyName: 'Tech Park Plaza',
      side: 'BUY',
      units: 8,
      pricePerUnit: 52500,
      totalValue: 420000,
      date: '2024-01-18',
      counterparty: 'User123',
    },
    {
      id: 't2',
      propertyName: 'Retail Mall Complex',
      side: 'SELL',
      units: 3,
      pricePerUnit: 78000,
      totalValue: 234000,
      date: '2024-01-17',
      counterparty: 'User456',
    },
  ];

  useEffect(() => {
    loadMarketData();
  }, []);

  const loadMarketData = async () => {
    // TODO: Replace with actual API calls
    setOrderBooks(mockOrderBooks);
    setMyOrders(mockMyOrders);
    setTradeHistory(mockTradeHistory);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMarketData();
    setRefreshing(false);
  };

  const handlePlaceOrder = (orderBook: OrderBook, side: 'BUY' | 'SELL') => {
    // TODO: Navigate to order placement screen
    navigation.navigate('Investment' as never, { 
      propertyId: orderBook.propertyId,
      mode: 'secondary',
      side 
    } as never);
  };

  const handleCancelOrder = (orderId: string) => {
    // TODO: Implement order cancellation
    console.log('Cancel order:', orderId);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Secondary Market</Text>
      <Text style={styles.subtitle}>Trade units with other investors</Text>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'market' && styles.activeTab]}
        onPress={() => setActiveTab('market')}
      >
        <Text style={[styles.tabText, activeTab === 'market' && styles.activeTabText]}>
          Market
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'my-orders' && styles.activeTab]}
        onPress={() => setActiveTab('my-orders')}
      >
        <Text style={[styles.tabText, activeTab === 'my-orders' && styles.activeTabText]}>
          My Orders
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'trade-history' && styles.activeTab]}
        onPress={() => setActiveTab('trade-history')}
      >
        <Text style={[styles.tabText, activeTab === 'trade-history' && styles.activeTabText]}>
          History
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search properties..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={theme.colors.textTertiary}
        />
      </View>
    </View>
  );

  const renderMarket = () => (
    <View style={styles.marketSection}>
      {orderBooks.map((orderBook) => (
        <View key={orderBook.propertyId} style={styles.orderBookCard}>
          <View style={styles.orderBookHeader}>
            <View style={styles.propertyInfo}>
              <Text style={styles.propertyName}>{orderBook.propertyName}</Text>
              <View style={styles.priceInfo}>
                <Text style={styles.lastPrice}>₹{orderBook.lastTradePrice.toLocaleString()}</Text>
                <View style={[
                  styles.priceChange,
                  { backgroundColor: orderBook.priceChange >= 0 ? theme.colors.success : theme.colors.error }
                ]}>
                  <Text style={styles.priceChangeText}>
                    {orderBook.priceChange >= 0 ? '+' : ''}{orderBook.priceChange.toLocaleString()}
                  </Text>
                </View>
                <Text style={[
                  styles.priceChangePercentage,
                  { color: orderBook.priceChange >= 0 ? theme.colors.success : theme.colors.error }
                ]}>
                  {orderBook.priceChange >= 0 ? '+' : ''}{orderBook.priceChangePercentage.toFixed(2)}%
                </Text>
              </View>
            </View>
            <View style={styles.volumeInfo}>
              <Text style={styles.volumeLabel}>Volume</Text>
              <Text style={styles.volumeValue}>{orderBook.totalVolume}</Text>
            </View>
          </View>

          <View style={styles.orderBookContent}>
            <View style={styles.orderSide}>
              <Text style={styles.orderSideTitle}>Buy Orders</Text>
              {orderBook.buyOrders.slice(0, 3).map((order) => (
                <View key={order.id} style={styles.orderRow}>
                  <Text style={styles.orderUnits}>{order.units} units</Text>
                  <Text style={styles.orderPrice}>₹{order.pricePerUnit.toLocaleString()}</Text>
                  <Text style={styles.orderTotal}>₹{order.totalValue.toLocaleString()}</Text>
                </View>
              ))}
            </View>

            <View style={styles.orderSide}>
              <Text style={styles.orderSideTitle}>Sell Orders</Text>
              {orderBook.sellOrders.slice(0, 3).map((order) => (
                <View key={order.id} style={styles.orderRow}>
                  <Text style={styles.orderUnits}>{order.units} units</Text>
                  <Text style={styles.orderPrice}>₹{order.pricePerUnit.toLocaleString()}</Text>
                  <Text style={styles.orderTotal}>₹{order.totalValue.toLocaleString()}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.orderBookActions}>
            <CustomButton
              title="Buy Units"
              onPress={() => handlePlaceOrder(orderBook, 'BUY')}
              variant="primary"
              size="small"
              style={styles.actionButton}
            />
            <CustomButton
              title="Sell Units"
              onPress={() => handlePlaceOrder(orderBook, 'SELL')}
              variant="outline"
              size="small"
              style={styles.actionButton}
            />
          </View>
        </View>
      ))}
    </View>
  );

  const renderMyOrders = () => (
    <View style={styles.myOrdersSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>My Orders ({myOrders.length})</Text>
      </View>

      {myOrders.map((order) => (
        <View key={order.id} style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <View style={styles.orderInfo}>
              <Text style={styles.orderPropertyName}>{order.propertyName}</Text>
              <Text style={styles.orderLocation}>{order.location}</Text>
              <View style={styles.orderMeta}>
                <Text style={[
                  styles.orderSide,
                  { 
                    backgroundColor: order.side === 'BUY' ? theme.colors.success : theme.colors.warning,
                    color: theme.colors.textInverse
                  }
                ]}>
                  {order.side}
                </Text>
                <Text style={styles.orderUnits}>{order.units} units</Text>
              </View>
            </View>
            <View style={styles.orderPriceInfo}>
              <Text style={styles.orderPriceValue}>₹{order.pricePerUnit.toLocaleString()}</Text>
              <Text style={styles.orderTotalValue}>₹{order.totalValue.toLocaleString()}</Text>
            </View>
          </View>

          <View style={styles.orderFooter}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: order.status === 'Active' ? theme.colors.success : theme.colors.warning }
            ]}>
              <Text style={styles.statusText}>{order.status}</Text>
            </View>
            <Text style={styles.orderDate}>Created: {order.createdAt}</Text>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => handleCancelOrder(order.id)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderTradeHistory = () => (
    <View style={styles.tradeHistorySection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Trade History ({tradeHistory.length})</Text>
      </View>

      {tradeHistory.map((trade) => (
        <View key={trade.id} style={styles.tradeCard}>
          <View style={styles.tradeHeader}>
            <View style={styles.tradeInfo}>
              <Text style={styles.tradePropertyName}>{trade.propertyName}</Text>
              <View style={styles.tradeMeta}>
                <Text style={[
                  styles.tradeSide,
                  { 
                    backgroundColor: trade.side === 'BUY' ? theme.colors.success : theme.colors.warning,
                    color: theme.colors.textInverse
                  }
                ]}>
                  {trade.side}
                </Text>
                <Text style={styles.tradeUnits}>{trade.units} units</Text>
              </View>
            </View>
            <View style={styles.tradePriceInfo}>
              <Text style={styles.tradePriceValue}>₹{trade.pricePerUnit.toLocaleString()}</Text>
              <Text style={styles.tradeTotalValue}>₹{trade.totalValue.toLocaleString()}</Text>
            </View>
          </View>

          <View style={styles.tradeFooter}>
            <Text style={styles.tradeDate}>{trade.date}</Text>
            <Text style={styles.tradeCounterparty}>with {trade.counterparty}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'market':
        return renderMarket();
      case 'my-orders':
        return renderMyOrders();
      case 'trade-history':
        return renderTradeHistory();
      default:
        return renderMarket();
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
        {activeTab === 'market' && renderSearchBar()}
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
  marketSection: {
    paddingHorizontal: theme.spacing.xl,
  },
  orderBookCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  orderBookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
  },
  propertyInfo: {
    flex: 1,
  },
  propertyName: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  priceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  lastPrice: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  priceChange: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  priceChangeText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  priceChangePercentage: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
  },
  volumeInfo: {
    alignItems: 'flex-end',
  },
  volumeLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  volumeValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  orderBookContent: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  orderSide: {
    flex: 1,
  },
  orderSideTitle: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  orderUnits: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    flex: 1,
  },
  orderPrice: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.text,
    flex: 1,
    textAlign: 'center',
  },
  orderTotal: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.text,
    flex: 1,
    textAlign: 'right',
  },
  orderBookActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  myOrdersSection: {
    paddingHorizontal: theme.spacing.xl,
  },
  tradeHistorySection: {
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
  orderCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  orderInfo: {
    flex: 1,
  },
  orderPropertyName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  orderLocation: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  orderMeta: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  orderSide: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  orderUnits: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  orderPriceInfo: {
    alignItems: 'flex-end',
  },
  orderPriceValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  orderTotalValue: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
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
  orderDate: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  cancelButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.error,
  },
  cancelButtonText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  tradeCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  tradeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  tradeInfo: {
    flex: 1,
  },
  tradePropertyName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  tradeMeta: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  tradeSide: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  tradeUnits: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  tradePriceInfo: {
    alignItems: 'flex-end',
  },
  tradePriceValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  tradeTotalValue: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  tradeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  tradeDate: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  tradeCounterparty: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
  },
});

export default SecondaryMarketScreen;
