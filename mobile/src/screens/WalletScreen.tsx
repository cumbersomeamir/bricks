import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Dimensions,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';
import CustomButton from '../components/CustomButton';

const { width } = Dimensions.get('window');

interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'INVESTMENT' | 'DISTRIBUTION' | 'SECONDARY_BUY' | 'SECONDARY_SELL' | 'FEE' | 'REFUND';
  amount: number;
  fee: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  description: string;
  referenceId?: string;
  createdAt: string;
  updatedAt: string;
}

interface BankAccount {
  id: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  isDefault: boolean;
  isVerified: boolean;
}

const WalletScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showBankAccountModal, setShowBankAccountModal] = useState(false);
  const [selectedTransactionType, setSelectedTransactionType] = useState<'all' | 'credit' | 'debit'>('all');
  const [amount, setAmount] = useState('');
  const [selectedBankAccount, setSelectedBankAccount] = useState<string>('');

  // Mock data - replace with API calls
  const [walletBalance, setWalletBalance] = useState({
    balance: 50000,
    availableAmount: 45000,
    lockedAmount: 5000,
    currency: 'INR',
  });

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'DEPOSIT',
      amount: 10000,
      fee: 0,
      status: 'COMPLETED',
      description: 'Bank transfer from HDFC Bank',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
    },
    {
      id: '2',
      type: 'INVESTMENT',
      amount: -5000,
      fee: 50,
      status: 'COMPLETED',
      description: 'Investment in Downtown Office Complex',
      referenceId: 'INV-001',
      createdAt: '2024-01-14T14:20:00Z',
      updatedAt: '2024-01-14T14:20:00Z',
    },
    {
      id: '3',
      type: 'DISTRIBUTION',
      amount: 250,
      fee: 0,
      status: 'COMPLETED',
      description: 'Monthly rental income distribution',
      referenceId: 'DIST-001',
      createdAt: '2024-01-10T09:00:00Z',
      updatedAt: '2024-01-10T09:00:00Z',
    },
    {
      id: '4',
      type: 'WITHDRAWAL',
      amount: -2000,
      fee: 25,
      status: 'PENDING',
      description: 'Withdrawal to HDFC Bank',
      createdAt: '2024-01-12T16:45:00Z',
      updatedAt: '2024-01-12T16:45:00Z',
    },
  ]);

  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    {
      id: '1',
      bankName: 'HDFC Bank',
      accountHolderName: 'John Doe',
      accountNumber: 'XXXX1234',
      ifscCode: 'HDFC0001234',
      isDefault: true,
      isVerified: true,
    },
    {
      id: '2',
      bankName: 'ICICI Bank',
      accountHolderName: 'John Doe',
      accountNumber: 'XXXX5678',
      ifscCode: 'ICIC0005678',
      isDefault: false,
      isVerified: true,
    },
  ]);

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    // TODO: Replace with actual API calls
    // const response = await api.getWalletBalance();
    // const transactionsResponse = await api.getTransactions();
    // const bankAccountsResponse = await api.getBankAccounts();
    
    // setWalletBalance(response.data);
    // setTransactions(transactionsResponse.data);
    // setBankAccounts(bankAccountsResponse.data);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWalletData();
    setRefreshing(false);
  };

  const handleAddMoney = () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    // TODO: Implement add money functionality
    Alert.alert(
      'Add Money',
      `Add ₹${amount} to your wallet?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add Money',
          onPress: () => {
            console.log('Adding money:', amount);
            // TODO: Call API to add money
            setShowAddMoneyModal(false);
            setAmount('');
            Alert.alert('Success', 'Money added successfully!');
          },
        },
      ]
    );
  };

  const handleWithdraw = () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (!selectedBankAccount) {
      Alert.alert('Error', 'Please select a bank account');
      return;
    }

    if (parseFloat(amount) > walletBalance.availableAmount) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    // TODO: Implement withdrawal functionality
    Alert.alert(
      'Withdraw Money',
      `Withdraw ₹${amount} to your bank account?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Withdraw',
          onPress: () => {
            console.log('Withdrawing money:', amount);
            // TODO: Call API to withdraw money
            setShowWithdrawModal(false);
            setAmount('');
            setSelectedBankAccount('');
            Alert.alert('Success', 'Withdrawal request submitted successfully!');
          },
        },
      ]
    );
  };

  const handleAddBankAccount = () => {
    // TODO: Navigate to add bank account screen
    Alert.alert('Add Bank Account', 'Navigate to add bank account screen');
  };

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'DEPOSIT':
        return '💰';
      case 'WITHDRAWAL':
        return '💸';
      case 'INVESTMENT':
        return '🏢';
      case 'DISTRIBUTION':
        return '📈';
      case 'SECONDARY_BUY':
        return '🔄';
      case 'SECONDARY_SELL':
        return '🔄';
      case 'FEE':
        return '💳';
      case 'REFUND':
        return '↩️';
      default:
        return '💼';
    }
  };

  const getTransactionColor = (type: Transaction['type']) => {
    switch (type) {
      case 'DEPOSIT':
      case 'DISTRIBUTION':
      case 'REFUND':
        return theme.colors.success;
      case 'WITHDRAWAL':
      case 'INVESTMENT':
      case 'FEE':
        return theme.colors.error;
      case 'SECONDARY_BUY':
      case 'SECONDARY_SELL':
        return theme.colors.primary;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusColor = (status: Transaction['status']) => {
    switch (status) {
      case 'COMPLETED':
        return theme.colors.success;
      case 'PENDING':
        return theme.colors.warning;
      case 'FAILED':
      case 'CANCELLED':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    if (selectedTransactionType === 'credit') {
      return transaction.amount > 0;
    } else if (selectedTransactionType === 'debit') {
      return transaction.amount < 0;
    }
    return true;
  });

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Wallet</Text>
      <Text style={styles.subtitle}>Manage your funds and transactions</Text>
    </View>
  );

  const renderBalanceCard = () => (
    <View style={styles.balanceCard}>
      <View style={styles.balanceHeader}>
        <Text style={styles.balanceTitle}>Available Balance</Text>
        <TouchableOpacity onPress={() => setShowAddMoneyModal(true)}>
          <Text style={styles.addMoneyButton}>+ Add Money</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.balanceAmount}>₹{walletBalance.availableAmount.toLocaleString()}</Text>
      
      <View style={styles.balanceDetails}>
        <View style={styles.balanceItem}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceValue}>₹{walletBalance.balance.toLocaleString()}</Text>
        </View>
        
        <View style={styles.balanceItem}>
          <Text style={styles.balanceLabel}>Locked Amount</Text>
          <Text style={styles.balanceValue}>₹{walletBalance.lockedAmount.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <CustomButton
          title="Add Money"
          onPress={() => setShowAddMoneyModal(true)}
          variant="primary"
          style={styles.actionButton}
        />
        
        <CustomButton
          title="Withdraw"
          onPress={() => setShowWithdrawModal(true)}
          variant="outline"
          style={styles.actionButton}
        />
      </View>
    </View>
  );

  const renderBankAccounts = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Bank Accounts</Text>
        <TouchableOpacity onPress={handleAddBankAccount}>
          <Text style={styles.addButton}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {bankAccounts.map((account) => (
        <View key={account.id} style={styles.bankAccountCard}>
          <View style={styles.bankAccountInfo}>
            <View style={styles.bankIcon}>
              <Text style={styles.bankIconText}>🏦</Text>
            </View>
            
            <View style={styles.bankDetails}>
              <Text style={styles.bankName}>{account.bankName}</Text>
              <Text style={styles.accountNumber}>{account.accountNumber}</Text>
              <Text style={styles.accountHolder}>{account.accountHolderName}</Text>
            </View>
            
            <View style={styles.bankStatus}>
              {account.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultText}>Default</Text>
                </View>
              )}
              {account.isVerified ? (
                <Text style={styles.verifiedIcon}>✅</Text>
              ) : (
                <Text style={styles.unverifiedIcon}>⏳</Text>
              )}
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderTransactionFilters = () => (
    <View style={styles.filtersContainer}>
      <TouchableOpacity
        style={[
          styles.filterButton,
          selectedTransactionType === 'all' && styles.filterButtonActive
        ]}
        onPress={() => setSelectedTransactionType('all')}
      >
        <Text style={[
          styles.filterButtonText,
          selectedTransactionType === 'all' && styles.filterButtonTextActive
        ]}>
          All
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.filterButton,
          selectedTransactionType === 'credit' && styles.filterButtonActive
        ]}
        onPress={() => setSelectedTransactionType('credit')}
      >
        <Text style={[
          styles.filterButtonText,
          selectedTransactionType === 'credit' && styles.filterButtonTextActive
        ]}>
          Credits
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.filterButton,
          selectedTransactionType === 'debit' && styles.filterButtonActive
        ]}
        onPress={() => setSelectedTransactionType('debit')}
      >
        <Text style={[
          styles.filterButtonText,
          selectedTransactionType === 'debit' && styles.filterButtonTextActive
        ]}>
          Debits
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderTransactions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      
      {filteredTransactions.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No transactions found</Text>
        </View>
      ) : (
        filteredTransactions.map((transaction) => (
          <View key={transaction.id} style={styles.transactionCard}>
            <View style={styles.transactionIcon}>
              <Text style={styles.transactionIconText}>
                {getTransactionIcon(transaction.type)}
              </Text>
            </View>
            
            <View style={styles.transactionInfo}>
              <Text style={styles.transactionDescription}>{transaction.description}</Text>
              <Text style={styles.transactionDate}>
                {new Date(transaction.createdAt).toLocaleDateString()}
              </Text>
              {transaction.referenceId && (
                <Text style={styles.transactionReference}>Ref: {transaction.referenceId}</Text>
              )}
            </View>
            
            <View style={styles.transactionAmount}>
              <Text style={[
                styles.transactionAmountText,
                { color: getTransactionColor(transaction.type) }
              ]}>
                {transaction.amount > 0 ? '+' : ''}₹{Math.abs(transaction.amount).toLocaleString()}
              </Text>
              
              {transaction.fee > 0 && (
                <Text style={styles.transactionFee}>Fee: ₹{transaction.fee}</Text>
              )}
              
              <View style={[
                styles.transactionStatus,
                { backgroundColor: getStatusColor(transaction.status) }
              ]}>
                <Text style={styles.transactionStatusText}>
                  {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1).toLowerCase()}
                </Text>
              </View>
            </View>
          </View>
        ))
      )}
    </View>
  );

  const renderAddMoneyModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Add Money</Text>
          <TouchableOpacity onPress={() => setShowAddMoneyModal(false)}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.modalContent}>
          <Text style={styles.modalLabel}>Amount (₹)</Text>
          <TextInput
            style={styles.modalInput}
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter amount"
            placeholderTextColor={theme.colors.textTertiary}
            keyboardType="numeric"
          />
          
          <CustomButton
            title="Add Money"
            onPress={handleAddMoney}
            variant="primary"
            fullWidth
            style={styles.modalButton}
          />
        </View>
      </View>
    </View>
  );

  const renderWithdrawModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Withdraw Money</Text>
          <TouchableOpacity onPress={() => setShowWithdrawModal(false)}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.modalContent}>
          <Text style={styles.modalLabel}>Amount (₹)</Text>
          <TextInput
            style={styles.modalInput}
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter amount"
            placeholderTextColor={theme.colors.textTertiary}
            keyboardType="numeric"
          />
          
          <Text style={styles.modalLabel}>Select Bank Account</Text>
          <View style={styles.bankAccountSelector}>
            {bankAccounts.map((account) => (
              <TouchableOpacity
                key={account.id}
                style={[
                  styles.bankAccountOption,
                  selectedBankAccount === account.id && styles.bankAccountOptionSelected
                ]}
                onPress={() => setSelectedBankAccount(account.id)}
              >
                <Text style={styles.bankAccountOptionText}>
                  {account.bankName} - {account.accountNumber}
                </Text>
                {selectedBankAccount === account.id && (
                  <Text style={styles.selectedIcon}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
          
          <CustomButton
            title="Withdraw"
            onPress={handleWithdraw}
            variant="primary"
            fullWidth
            style={styles.modalButton}
          />
        </View>
      </View>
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
        {renderBalanceCard()}
        {renderBankAccounts()}
        {renderTransactionFilters()}
        {renderTransactions()}
      </ScrollView>

      {/* Add Money Modal */}
      {showAddMoneyModal && renderAddMoneyModal()}
      
      {/* Withdraw Modal */}
      {showWithdrawModal && renderWithdrawModal()}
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
  balanceCard: {
    backgroundColor: theme.colors.primary,
    marginHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  balanceTitle: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textInverse,
    opacity: 0.9,
  },
  addMoneyButton: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
    textDecorationLine: 'underline',
  },
  balanceAmount: {
    fontSize: theme.typography.fontSize['4xl'],
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
    marginBottom: theme.spacing.lg,
  },
  balanceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    opacity: 0.8,
    marginBottom: theme.spacing.xs,
  },
  balanceValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textInverse,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  section: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  addButton: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  bankAccountCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  bankAccountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bankIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  bankIconText: {
    fontSize: 20,
  },
  bankDetails: {
    flex: 1,
  },
  bankName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  accountNumber: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  accountHolder: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  bankStatus: {
    alignItems: 'flex-end',
  },
  defaultBadge: {
    backgroundColor: theme.colors.warning,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.xs,
  },
  defaultText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  verifiedIcon: {
    fontSize: 16,
  },
  unverifiedIcon: {
    fontSize: 16,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  filterButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterButtonText: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  filterButtonTextActive: {
    color: theme.colors.textInverse,
  },
  transactionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  transactionIconText: {
    fontSize: 20,
  },
  transactionInfo: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  transactionDescription: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  transactionDate: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  transactionReference: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textTertiary,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  transactionAmountText: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    marginBottom: theme.spacing.xs,
  },
  transactionFee: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  transactionStatus: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  transactionStatusText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emptyStateText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    margin: theme.spacing.xl,
    width: width - theme.spacing.xl * 2,
    maxHeight: '80%',
    ...theme.shadows.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  closeButton: {
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.textSecondary,
    padding: theme.spacing.xs,
  },
  modalContent: {
    padding: theme.spacing.lg,
  },
  modalLabel: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.base,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    marginBottom: theme.spacing.lg,
  },
  bankAccountSelector: {
    marginBottom: theme.spacing.lg,
  },
  bankAccountOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.base,
    marginBottom: theme.spacing.sm,
  },
  bankAccountOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  bankAccountOptionText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text,
  },
  selectedIcon: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.bold,
  },
  modalButton: {
    marginTop: theme.spacing.md,
  },
});

export default WalletScreen;
