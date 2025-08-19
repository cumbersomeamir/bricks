import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';
import CustomButton from '../components/CustomButton';

const { width } = Dimensions.get('window');

interface SupportTicket {
  id: string;
  subject: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'PENDING_USER';
  category: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  resolvedAt?: string;
  messages: SupportMessage[];
}

interface SupportMessage {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderType: 'USER' | 'AGENT';
  createdAt: string;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  isExpanded: boolean;
}

const SupportScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'tickets' | 'faq' | 'contact'>('tickets');
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [showTicketDetailModal, setShowTicketDetailModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [newMessage, setNewMessage] = useState('');
  
  // New ticket form
  const [newTicketForm, setNewTicketForm] = useState({
    subject: '',
    description: '',
    category: '',
    priority: 'MEDIUM' as SupportTicket['priority'],
  });

  // Mock data - replace with API calls
  const [tickets, setTickets] = useState<SupportTicket[]>([
    {
      id: '1',
      subject: 'Investment not reflecting in portfolio',
      description: 'I made an investment yesterday but it\'s not showing up in my portfolio. Please help.',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      category: 'Investment Issues',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T14:20:00Z',
      assignedTo: 'Support Agent 1',
      messages: [
        {
          id: '1',
          content: 'I made an investment yesterday but it\'s not showing up in my portfolio. Please help.',
          senderId: user?.id || 'user1',
          senderName: user?.firstName || 'User',
          senderType: 'USER',
          createdAt: '2024-01-15T10:30:00Z',
        },
        {
          id: '2',
          content: 'Thank you for reaching out. I can see your investment was processed successfully. There might be a delay in portfolio updates. Let me check this for you.',
          senderId: 'agent1',
          senderName: 'Support Agent',
          senderType: 'AGENT',
          createdAt: '2024-01-15T11:00:00Z',
        },
      ],
    },
    {
      id: '2',
      subject: 'KYC verification pending',
      description: 'My KYC has been pending for over a week. When will it be processed?',
      priority: 'MEDIUM',
      status: 'OPEN',
      category: 'KYC & Verification',
      createdAt: '2024-01-14T09:15:00Z',
      updatedAt: '2024-01-14T09:15:00Z',
      messages: [
        {
          id: '3',
          content: 'My KYC has been pending for over a week. When will it be processed?',
          senderId: user?.id || 'user1',
          senderName: user?.firstName || 'User',
          senderType: 'USER',
          createdAt: '2024-01-14T09:15:00Z',
        },
      ],
    },
    {
      id: '3',
      subject: 'Withdrawal request status',
      description: 'I submitted a withdrawal request 3 days ago. What\'s the current status?',
      priority: 'LOW',
      status: 'RESOLVED',
      category: 'Wallet & Transactions',
      createdAt: '2024-01-12T16:45:00Z',
      updatedAt: '2024-01-13T10:30:00Z',
      resolvedAt: '2024-01-13T10:30:00Z',
      messages: [
        {
          id: '4',
          content: 'I submitted a withdrawal request 3 days ago. What\'s the current status?',
          senderId: user?.id || 'user1',
          senderName: user?.firstName || 'User',
          senderType: 'USER',
          createdAt: '2024-01-12T16:45:00Z',
        },
        {
          id: '5',
          content: 'Your withdrawal has been processed and the funds have been transferred to your bank account. You should receive it within 1-2 business days.',
          senderId: 'agent1',
          senderName: 'Support Agent',
          senderType: 'AGENT',
          createdAt: '2024-01-13T10:30:00Z',
        },
      ],
    },
  ]);

  const [faqs, setFaqs] = useState<FAQ[]>([
    {
      id: '1',
      question: 'How do I start investing in properties?',
      answer: 'To start investing, you need to complete your KYC verification, add money to your wallet, and browse available properties. Once you find a property you like, you can invest in units starting from the minimum investment amount.',
      category: 'Investing',
      isExpanded: false,
    },
    {
      id: '2',
      question: 'What is the minimum investment amount?',
      answer: 'The minimum investment amount varies by property, but typically starts from ₹5,000. Each property listing shows the minimum investment required.',
      category: 'Investing',
      isExpanded: false,
    },
    {
      id: '3',
      question: 'How often do I receive rental income?',
      answer: 'Rental income distributions are typically made monthly, quarterly, or annually depending on the property. You can check the distribution schedule in your property details.',
      category: 'Income & Distributions',
      isExpanded: false,
    },
    {
      id: '4',
      question: 'Can I sell my investment units?',
      answer: 'Yes, you can sell your units on our secondary market. The platform facilitates peer-to-peer trading of investment units.',
      category: 'Secondary Market',
      isExpanded: false,
    },
    {
      id: '5',
      question: 'How do I add money to my wallet?',
      answer: 'You can add money to your wallet using UPI, net banking, or card payments. Go to your wallet section and click on "Add Money" to proceed.',
      category: 'Wallet & Payments',
      isExpanded: false,
    },
    {
      id: '6',
      question: 'What documents are required for KYC?',
      answer: 'For KYC, you need to provide PAN card, Aadhar card, address proof, and income proof. All documents should be clear and valid.',
      category: 'KYC & Verification',
      isExpanded: false,
    },
  ]);

  const categories = [
    'Investment Issues',
    'KYC & Verification',
    'Wallet & Transactions',
    'Property Information',
    'Technical Support',
    'Account Issues',
    'Other',
  ];

  const priorities = [
    { value: 'LOW', label: 'Low', color: theme.colors.success },
    { value: 'MEDIUM', label: 'Medium', color: theme.colors.warning },
    { value: 'HIGH', label: 'High', color: theme.colors.error },
    { value: 'URGENT', label: 'Urgent', color: theme.colors.error },
  ];

  useEffect(() => {
    loadSupportData();
  }, []);

  const loadSupportData = async () => {
    // TODO: Replace with actual API calls
    // const ticketsResponse = await api.getSupportTickets();
    // const faqsResponse = await api.getFAQs();
    
    // setTickets(ticketsResponse.data);
    // setFaqs(faqsResponse.data);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSupportData();
    setRefreshing(false);
  };

  const handleCreateTicket = () => {
    if (!newTicketForm.subject.trim() || !newTicketForm.description.trim() || !newTicketForm.category) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // TODO: Create ticket via API
    const newTicket: SupportTicket = {
      id: Date.now().toString(),
      subject: newTicketForm.subject,
      description: newTicketForm.description,
      priority: newTicketForm.priority,
      status: 'OPEN',
      category: newTicketForm.category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: '1',
          content: newTicketForm.description,
          senderId: user?.id || 'user1',
          senderName: user?.firstName || 'User',
          senderType: 'USER',
          createdAt: new Date().toISOString(),
        },
      ],
    };

    setTickets(prev => [newTicket, ...prev]);
    setShowNewTicketModal(false);
    setNewTicketForm({
      subject: '',
      description: '',
      category: '',
      priority: 'MEDIUM',
    });

    Alert.alert('Success', 'Support ticket created successfully!');
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedTicket) return;

    const message: SupportMessage = {
      id: Date.now().toString(),
      content: newMessage,
      senderId: user?.id || 'user1',
      senderName: user?.firstName || 'User',
      senderType: 'USER',
      createdAt: new Date().toISOString(),
    };

    // Update ticket with new message
    setTickets(prev => 
      prev.map(ticket => 
        ticket.id === selectedTicket.id 
          ? { 
              ...ticket, 
              messages: [...ticket.messages, message],
              updatedAt: new Date().toISOString(),
              status: 'PENDING_USER' as SupportTicket['status']
            }
          : ticket
      )
    );

    setSelectedTicket(prev => prev ? { ...prev, messages: [...prev.messages, message] } : null);
    setNewMessage('');

    // TODO: Send message via API
    console.log('Message sent:', message);
  };

  const toggleFAQ = (faqId: string) => {
    setFaqs(prev => 
      prev.map(faq => 
        faq.id === faqId 
          ? { ...faq, isExpanded: !faq.isExpanded }
          : faq
      )
    );
  };

  const getPriorityColor = (priority: SupportTicket['priority']) => {
    switch (priority) {
      case 'LOW':
        return theme.colors.success;
      case 'MEDIUM':
        return theme.colors.warning;
      case 'HIGH':
      case 'URGENT':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusColor = (status: SupportTicket['status']) => {
    switch (status) {
      case 'OPEN':
        return theme.colors.warning;
      case 'IN_PROGRESS':
        return theme.colors.primary;
      case 'RESOLVED':
        return theme.colors.success;
      case 'CLOSED':
        return theme.colors.textSecondary;
      case 'PENDING_USER':
        return theme.colors.info;
      default:
        return theme.colors.textSecondary;
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Support</Text>
      <Text style={styles.subtitle}>Get help and manage your tickets</Text>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'tickets' && styles.activeTab]}
        onPress={() => setActiveTab('tickets')}
      >
        <Text style={[styles.tabText, activeTab === 'tickets' && styles.activeTabText]}>
          My Tickets ({tickets.length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'faq' && styles.activeTab]}
        onPress={() => setActiveTab('faq')}
      >
        <Text style={[styles.tabText, activeTab === 'faq' && styles.activeTabText]}>
          FAQ
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'contact' && styles.activeTab]}
        onPress={() => setActiveTab('contact')}
      >
        <Text style={[styles.tabText, activeTab === 'contact' && styles.activeTabText]}>
          Contact
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderTicketsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Support Tickets</Text>
        <TouchableOpacity onPress={() => setShowNewTicketModal(true)}>
          <Text style={styles.newTicketButton}>+ New Ticket</Text>
        </TouchableOpacity>
      </View>

      {tickets.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No support tickets yet</Text>
          <Text style={styles.emptyStateSubtext}>Create a new ticket to get help</Text>
          <CustomButton
            title="Create First Ticket"
            onPress={() => setShowNewTicketModal(true)}
            variant="primary"
            style={styles.emptyStateButton}
          />
        </View>
      ) : (
        tickets.map((ticket) => (
          <TouchableOpacity
            key={ticket.id}
            style={styles.ticketCard}
            onPress={() => {
              setSelectedTicket(ticket);
              setShowTicketDetailModal(true);
            }}
          >
            <View style={styles.ticketHeader}>
              <Text style={styles.ticketSubject}>{ticket.subject}</Text>
              <View style={styles.ticketMeta}>
                <View style={[
                  styles.priorityBadge,
                  { backgroundColor: getPriorityColor(ticket.priority) }
                ]}>
                  <Text style={styles.priorityText}>
                    {priorities.find(p => p.value === ticket.priority)?.label}
                  </Text>
                </View>
                
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(ticket.status) }
                ]}>
                  <Text style={styles.statusText}>
                    {ticket.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={styles.ticketDescription} numberOfLines={2}>
              {ticket.description}
            </Text>

            <View style={styles.ticketFooter}>
              <Text style={styles.ticketCategory}>{ticket.category}</Text>
              <Text style={styles.ticketDate}>
                {new Date(ticket.createdAt).toLocaleDateString()}
              </Text>
            </View>

            {ticket.messages.length > 1 && (
              <View style={styles.messageCount}>
                <Text style={styles.messageCountText}>
                  {ticket.messages.length - 1} replies
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))
      )}
    </View>
  );

  const renderFAQTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Frequently Asked Questions</Text>
      
      {faqs.map((faq) => (
        <View key={faq.id} style={styles.faqCard}>
          <TouchableOpacity
            style={styles.faqQuestion}
            onPress={() => toggleFAQ(faq.id)}
          >
            <Text style={styles.faqQuestionText}>{faq.question}</Text>
            <Text style={styles.faqExpandIcon}>
              {faq.isExpanded ? '−' : '+'}
            </Text>
          </TouchableOpacity>
          
          {faq.isExpanded && (
            <View style={styles.faqAnswer}>
              <Text style={styles.faqAnswerText}>{faq.answer}</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );

  const renderContactTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Contact Information</Text>
      
      <View style={styles.contactCard}>
        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>📧</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Email Support</Text>
            <Text style={styles.contactValue}>support@bricks.com</Text>
            <Text style={styles.contactNote}>Response within 24 hours</Text>
          </View>
        </View>

        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>📞</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Phone Support</Text>
            <Text style={styles.contactValue}>+91 1800-123-4567</Text>
            <Text style={styles.contactNote}>Mon-Fri, 9 AM - 6 PM IST</Text>
          </View>
        </View>

        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>💬</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Live Chat</Text>
            <Text style={styles.contactValue}>Available on website</Text>
            <Text style={styles.contactNote}>Instant response</Text>
          </View>
        </View>

        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>📱</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>WhatsApp</Text>
            <Text style={styles.contactValue}>+91 98765-43210</Text>
            <Text style={styles.contactNote}>Business hours only</Text>
          </View>
        </View>
      </View>

      <View style={styles.officeInfo}>
        <Text style={styles.officeTitle}>Office Address</Text>
        <Text style={styles.officeAddress}>
          Bricks Platform Pvt. Ltd.{'\n'}
          123, Tech Park, Phase 2{'\n'}
          Whitefield, Bangalore - 560066{'\n'}
          Karnataka, India
        </Text>
      </View>
    </View>
  );

  const renderNewTicketModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Create New Ticket</Text>
          <TouchableOpacity onPress={() => setShowNewTicketModal(false)}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.modalLabel}>Subject *</Text>
          <TextInput
            style={styles.modalInput}
            value={newTicketForm.subject}
            onChangeText={(text) => setNewTicketForm(prev => ({ ...prev, subject: text }))}
            placeholder="Brief description of your issue"
            placeholderTextColor={theme.colors.textTertiary}
          />
          
          <Text style={styles.modalLabel}>Category *</Text>
          <View style={styles.categorySelector}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryOption,
                  newTicketForm.category === category && styles.categoryOptionSelected
                ]}
                onPress={() => setNewTicketForm(prev => ({ ...prev, category }))}
              >
                <Text style={[
                  styles.categoryOptionText,
                  newTicketForm.category === category && styles.categoryOptionTextSelected
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <Text style={styles.modalLabel}>Priority *</Text>
          <View style={styles.prioritySelector}>
            {priorities.map((priority) => (
              <TouchableOpacity
                key={priority.value}
                style={[
                  styles.priorityOption,
                  newTicketForm.priority === priority.value && styles.priorityOptionSelected
                ]}
                onPress={() => setNewTicketForm(prev => ({ ...prev, priority: priority.value as SupportTicket['priority'] }))}
              >
                <View style={[styles.priorityIndicator, { backgroundColor: priority.color }]} />
                <Text style={[
                  styles.priorityOptionText,
                  newTicketForm.priority === priority.value && styles.priorityOptionTextSelected
                ]}>
                  {priority.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <Text style={styles.modalLabel}>Description *</Text>
          <TextInput
            style={[styles.modalInput, styles.modalTextArea]}
            value={newTicketForm.description}
            onChangeText={(text) => setNewTicketForm(prev => ({ ...prev, description: text }))}
            placeholder="Please provide detailed information about your issue..."
            placeholderTextColor={theme.colors.textTertiary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          
          <CustomButton
            title="Create Ticket"
            onPress={handleCreateTicket}
            variant="primary"
            fullWidth
            style={styles.modalButton}
          />
        </ScrollView>
      </View>
    </View>
  );

  const renderTicketDetailModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Ticket Details</Text>
          <TouchableOpacity onPress={() => setShowTicketDetailModal(false)}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.modalContent}>
          {selectedTicket && (
            <>
              <View style={styles.ticketDetailHeader}>
                <Text style={styles.ticketDetailSubject}>{selectedTicket.subject}</Text>
                <View style={styles.ticketDetailMeta}>
                  <View style={[
                    styles.priorityBadge,
                    { backgroundColor: getPriorityColor(selectedTicket.priority) }
                  ]}>
                    <Text style={styles.priorityText}>
                      {priorities.find(p => p.value === selectedTicket.priority)?.label}
                    </Text>
                  </View>
                  
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(selectedTicket.status) }
                  ]}>
                    <Text style={styles.statusText}>
                      {selectedTicket.status.replace('_', ' ')}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.ticketDetailCategory}>{selectedTicket.category}</Text>
              <Text style={styles.ticketDetailDate}>
                Created: {new Date(selectedTicket.createdAt).toLocaleDateString()}
              </Text>

              <View style={styles.messagesContainer}>
                <Text style={styles.messagesTitle}>Conversation</Text>
                
                {selectedTicket.messages.map((message) => (
                  <View
                    key={message.id}
                    style={[
                      styles.messageBubble,
                      message.senderType === 'USER' ? styles.userMessage : styles.agentMessage
                    ]}
                  >
                    <View style={styles.messageHeader}>
                      <Text style={styles.messageSender}>
                        {message.senderName} ({message.senderType === 'USER' ? 'You' : 'Support Agent'})
                      </Text>
                      <Text style={styles.messageTime}>
                        {new Date(message.createdAt).toLocaleTimeString()}
                      </Text>
                    </View>
                    <Text style={styles.messageContent}>{message.content}</Text>
                  </View>
                ))}
              </View>

              {selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && (
                <View style={styles.replySection}>
                  <Text style={styles.replyLabel}>Add a reply:</Text>
                  <TextInput
                    style={[styles.modalInput, styles.replyInput]}
                    value={newMessage}
                    onChangeText={setNewMessage}
                    placeholder="Type your message..."
                    placeholderTextColor={theme.colors.textTertiary}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                  <CustomButton
                    title="Send Reply"
                    onPress={handleSendMessage}
                    variant="primary"
                    fullWidth
                    style={styles.replyButton}
                  />
                </View>
              )}
            </>
          )}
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
        {renderTabs()}
        
        {activeTab === 'tickets' && renderTicketsTab()}
        {activeTab === 'faq' && renderFAQTab()}
        {activeTab === 'contact' && renderContactTab()}
      </ScrollView>

      {/* New Ticket Modal */}
      {showNewTicketModal && renderNewTicketModal()}
      
      {/* Ticket Detail Modal */}
      {showTicketDetailModal && renderTicketDetailModal()}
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
    fontSize: theme.typography.fontSize.sm,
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
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  tabTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  newTicketButton: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emptyStateText: {
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeight.semibold,
    marginBottom: theme.spacing.sm,
  },
  emptyStateSubtext: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  emptyStateButton: {
    minWidth: 200,
  },
  ticketCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  ticketSubject: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  ticketMeta: {
    alignItems: 'flex-end',
    gap: theme.spacing.xs,
  },
  priorityBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  priorityText: {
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
  },
  ticketDescription: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.sm,
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  ticketCategory: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  ticketDate: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textTertiary,
  },
  messageCount: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  messageCountText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  faqCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  faqQuestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  faqQuestionText: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    flex: 1,
    marginRight: theme.spacing.md,
  },
  faqExpandIcon: {
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.bold,
  },
  faqAnswer: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  faqAnswerText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.sm,
  },
  contactCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
  },
  contactIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  contactValue: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
    marginBottom: theme.spacing.xs,
  },
  contactNote: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  officeInfo: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  officeTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  officeAddress: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.sm,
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
    maxHeight: '90%',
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
  modalTextArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  categoryOption: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.base,
    backgroundColor: theme.colors.background,
  },
  categoryOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  categoryOptionText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text,
  },
  categoryOptionTextSelected: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  prioritySelector: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  priorityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.base,
    backgroundColor: theme.colors.background,
  },
  priorityOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  priorityIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: theme.spacing.sm,
  },
  priorityOptionText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text,
  },
  priorityOptionTextSelected: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  modalButton: {
    marginTop: theme.spacing.md,
  },
  ticketDetailHeader: {
    marginBottom: theme.spacing.md,
  },
  ticketDetailSubject: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  ticketDetailMeta: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  ticketDetailCategory: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  ticketDetailDate: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  messagesContainer: {
    marginBottom: theme.spacing.lg,
  },
  messagesTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  messageBubble: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.base,
    marginBottom: theme.spacing.sm,
  },
  userMessage: {
    backgroundColor: theme.colors.primaryLight,
    alignSelf: 'flex-end',
    marginLeft: theme.spacing.xl,
  },
  agentMessage: {
    backgroundColor: theme.colors.surface,
    alignSelf: 'flex-start',
    marginRight: theme.spacing.xl,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  messageSender: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  messageTime: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textTertiary,
  },
  messageContent: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.sm,
  },
  replySection: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.lg,
  },
  replyLabel: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  replyInput: {
    height: 80,
    marginBottom: theme.spacing.md,
  },
  replyButton: {
    marginTop: theme.spacing.sm,
  },
});

export default SupportScreen;
