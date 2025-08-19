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
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';
import CustomButton from '../components/CustomButton';

const { width } = Dimensions.get('window');

interface KYCStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  icon: string;
  isRequired: boolean;
}

interface DocumentUpload {
  id: string;
  type: string;
  name: string;
  status: 'pending' | 'uploaded' | 'verified' | 'rejected';
  uploadedAt?: string;
  verifiedAt?: string;
  rejectionReason?: string;
}

const KYCScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, updateUser } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [kycSteps, setKycSteps] = useState<KYCStep[]>([]);
  const [documents, setDocuments] = useState<DocumentUpload[]>([]);
  const [personalInfo, setPersonalInfo] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    dateOfBirth: '',
    gender: '',
    nationality: '',
    panNumber: '',
    aadharNumber: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    occupation: '',
    annualIncome: '',
    sourceOfFunds: '',
  });
  const [showPersonalInfoForm, setShowPersonalInfoForm] = useState(false);

  // Mock KYC steps - replace with API data
  const mockKycSteps: KYCStep[] = [
    {
      id: 'personal-info',
      title: 'Personal Information',
      description: 'Basic details and contact information',
      status: 'pending',
      icon: '👤',
      isRequired: true,
    },
    {
      id: 'identity-verification',
      title: 'Identity Verification',
      description: 'PAN card and Aadhar verification',
      status: 'pending',
      icon: '🆔',
      isRequired: true,
    },
    {
      id: 'address-verification',
      title: 'Address Verification',
      description: 'Proof of address documents',
      status: 'pending',
      icon: '🏠',
      isRequired: true,
    },
    {
      id: 'financial-profile',
      title: 'Financial Profile',
      description: 'Income and investment details',
      status: 'pending',
      icon: '💰',
      isRequired: true,
    },
    {
      id: 'risk-assessment',
      title: 'Risk Assessment',
      description: 'Investment risk tolerance',
      status: 'pending',
      icon: '📊',
      isRequired: true,
    },
    {
      id: 'document-upload',
      title: 'Document Upload',
      description: 'Upload required documents',
      status: 'pending',
      icon: '📎',
      isRequired: true,
    },
  ];

  const mockDocuments: DocumentUpload[] = [
    {
      id: '1',
      type: 'PAN Card',
      name: 'pan_card.jpg',
      status: 'pending',
    },
    {
      id: '2',
      type: 'Aadhar Card',
      name: 'aadhar_card.jpg',
      status: 'pending',
    },
    {
      id: '3',
      type: 'Address Proof',
      name: 'address_proof.jpg',
      status: 'pending',
    },
    {
      id: '4',
      type: 'Income Proof',
      name: 'income_proof.jpg',
      status: 'pending',
    },
  ];

  useEffect(() => {
    loadKYCData();
  }, []);

  const loadKYCData = async () => {
    // TODO: Replace with actual API calls
    setKycSteps(mockKycSteps);
    setDocuments(mockDocuments);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadKYCData();
    setRefreshing(false);
  };

  const handleStepPress = (stepIndex: number) => {
    setActiveStep(stepIndex);
  };

  const handlePersonalInfoSubmit = () => {
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'dateOfBirth', 'panNumber', 'aadharNumber', 'address', 'city', 'state', 'pincode'];
    const missingFields = requiredFields.filter(field => !personalInfo[field as keyof typeof personalInfo]);

    if (missingFields.length > 0) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // TODO: Submit personal info to API
    console.log('Personal info submitted:', personalInfo);
    
    // Update KYC step status
    setKycSteps(prev => 
      prev.map(step => 
        step.id === 'personal-info' 
          ? { ...step, status: 'completed' as const }
          : step
      )
    );

    setShowPersonalInfoForm(false);
    Alert.alert('Success', 'Personal information submitted successfully');
  };

  const handleDocumentUpload = (documentId: string) => {
    // TODO: Implement document upload functionality
    Alert.alert('Document Upload', 'Document upload functionality will be implemented here');
  };

  const handleSubmitKYC = () => {
    // Check if all required steps are completed
    const allStepsCompleted = kycSteps.every(step => step.status === 'completed');
    
    if (!allStepsCompleted) {
      Alert.alert('Error', 'Please complete all required steps before submitting KYC');
      return;
    }

    // TODO: Submit KYC for verification
    Alert.alert(
      'Submit KYC',
      'Are you sure you want to submit your KYC for verification? You won\'t be able to make changes after submission.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: () => {
            console.log('KYC submitted for verification');
            Alert.alert('Success', 'Your KYC has been submitted for verification. You will receive updates via email.');
          },
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>KYC Verification</Text>
      <Text style={styles.subtitle}>Complete your verification to start investing</Text>
    </View>
  );

  const renderProgressBar = () => {
    const completedSteps = kycSteps.filter(step => step.status === 'completed').length;
    const progressPercentage = (completedSteps / kycSteps.length) * 100;

    return (
      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Verification Progress</Text>
          <Text style={styles.progressText}>{completedSteps} of {kycSteps.length} steps completed</Text>
        </View>
        
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
        </View>
        
        <Text style={styles.progressPercentage}>{Math.round(progressPercentage)}%</Text>
      </View>
    );
  };

  const renderKYCSteps = () => (
    <View style={styles.stepsSection}>
      <Text style={styles.sectionTitle}>Verification Steps</Text>
      
      {kycSteps.map((step, index) => (
        <TouchableOpacity
          key={step.id}
          style={[
            styles.stepCard,
            activeStep === index && styles.activeStepCard,
            step.status === 'completed' && styles.completedStepCard
          ]}
          onPress={() => handleStepPress(index)}
        >
          <View style={styles.stepHeader}>
            <View style={[
              styles.stepIcon,
              step.status === 'completed' && styles.completedStepIcon
            ]}>
              <Text style={styles.stepIconText}>{step.icon}</Text>
            </View>
            
            <View style={styles.stepInfo}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDescription}>{step.description}</Text>
            </View>
            
            <View style={styles.stepStatus}>
              {step.status === 'completed' && (
                <Text style={styles.completedIcon}>✅</Text>
              )}
              {step.status === 'failed' && (
                <Text style={styles.failedIcon}>❌</Text>
              )}
              {step.status === 'pending' && (
                <Text style={styles.pendingIcon}>⏳</Text>
              )}
            </View>
          </View>

          {step.isRequired && (
            <View style={styles.requiredBadge}>
              <Text style={styles.requiredText}>Required</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderPersonalInfoForm = () => (
    <View style={styles.formSection}>
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>Personal Information</Text>
        <TouchableOpacity onPress={() => setShowPersonalInfoForm(false)}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.formContent} showsVerticalScrollIndicator={false}>
        <View style={styles.formRow}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>First Name *</Text>
            <TextInput
              style={styles.formInput}
              value={personalInfo.firstName}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, firstName: text }))}
              placeholder="Enter first name"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
          
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Last Name *</Text>
            <TextInput
              style={styles.formInput}
              value={personalInfo.lastName}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, lastName: text }))}
              placeholder="Enter last name"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
        </View>

        <View style={styles.formRow}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Date of Birth *</Text>
            <TextInput
              style={styles.formInput}
              value={personalInfo.dateOfBirth}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, dateOfBirth: text }))}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
          
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Gender</Text>
            <TextInput
              style={styles.formInput}
              value={personalInfo.gender}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, gender: text }))}
              placeholder="Male/Female/Other"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>PAN Number *</Text>
          <TextInput
            style={styles.formInput}
            value={personalInfo.panNumber}
            onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, panNumber: text.toUpperCase() }))}
            placeholder="Enter PAN number"
            placeholderTextColor={theme.colors.textTertiary}
            maxLength={10}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Aadhar Number *</Text>
          <TextInput
            style={styles.formInput}
            value={personalInfo.aadharNumber}
            onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, aadharNumber: text }))}
            placeholder="Enter Aadhar number"
            placeholderTextColor={theme.colors.textTertiary}
            maxLength={12}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Address *</Text>
          <TextInput
            style={styles.formInput}
            value={personalInfo.address}
            onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, address: text }))}
            placeholder="Enter complete address"
            placeholderTextColor={theme.colors.textTertiary}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.formRow}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>City *</Text>
            <TextInput
              style={styles.formInput}
              value={personalInfo.city}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, city: text }))}
              placeholder="Enter city"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
          
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>State *</Text>
            <TextInput
              style={styles.formInput}
              value={personalInfo.state}
              onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, state: text }))}
              placeholder="Enter state"
              placeholderTextColor={theme.colors.textTertiary}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Pincode *</Text>
          <TextInput
            style={styles.formInput}
            value={personalInfo.pincode}
            onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, pincode: text }))}
            placeholder="Enter pincode"
            placeholderTextColor={theme.colors.textTertiary}
            maxLength={6}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Occupation</Text>
          <TextInput
            style={styles.formInput}
            value={personalInfo.occupation}
            onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, occupation: text }))}
            placeholder="Enter your occupation"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Annual Income</Text>
          <TextInput
            style={styles.formInput}
            value={personalInfo.annualIncome}
            onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, annualIncome: text }))}
            placeholder="Enter annual income"
            placeholderTextColor={theme.colors.textTertiary}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Source of Funds</Text>
          <TextInput
            style={styles.formInput}
            value={personalInfo.sourceOfFunds}
            onChangeText={(text) => setPersonalInfo(prev => ({ ...prev, sourceOfFunds: text }))}
            placeholder="e.g., Salary, Business, Investments"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        <CustomButton
          title="Submit Personal Information"
          onPress={handlePersonalInfoSubmit}
          variant="primary"
          fullWidth
          style={styles.submitButton}
        />
      </ScrollView>
    </View>
  );

  const renderDocumentsSection = () => (
    <View style={styles.documentsSection}>
      <Text style={styles.sectionTitle}>Required Documents</Text>
      
      {documents.map((document) => (
        <View key={document.id} style={styles.documentCard}>
          <View style={styles.documentInfo}>
            <Text style={styles.documentType}>{document.type}</Text>
            <Text style={styles.documentName}>{document.name}</Text>
            <View style={[
              styles.documentStatus,
              { backgroundColor: 
                document.status === 'verified' ? theme.colors.success :
                document.status === 'rejected' ? theme.colors.error :
                document.status === 'uploaded' ? theme.colors.warning :
                theme.colors.textTertiary
              }
            ]}>
              <Text style={styles.documentStatusText}>
                {document.status.charAt(0).toUpperCase() + document.status.slice(1)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => handleDocumentUpload(document.id)}
          >
            <Text style={styles.uploadButtonText}>
              {document.status === 'pending' ? 'Upload' : 'Re-upload'}
            </Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderSubmitSection = () => (
    <View style={styles.submitSection}>
      <CustomButton
        title="Submit KYC for Verification"
        onPress={handleSubmitKYC}
        variant="primary"
        fullWidth
        size="large"
      />
      
      <Text style={styles.submitNote}>
        By submitting, you confirm that all information provided is accurate and complete.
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
        {renderProgressBar()}
        {renderKYCSteps()}
        {renderDocumentsSection()}
        {renderSubmitSection()}
      </ScrollView>

      {/* Personal Info Form Modal */}
      {showPersonalInfoForm && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            {renderPersonalInfoForm()}
          </View>
        </View>
      )}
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
  progressSection: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  progressTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  progressText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    marginBottom: theme.spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
  },
  progressPercentage: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.semibold,
    textAlign: 'center',
  },
  stepsSection: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  stepCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  activeStepCard: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  completedStepCard: {
    borderColor: theme.colors.success,
    backgroundColor: theme.colors.successLight,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  stepIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  completedStepIcon: {
    backgroundColor: theme.colors.success,
  },
  stepIconText: {
    fontSize: 20,
  },
  stepInfo: {
    flex: 1,
  },
  stepTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  stepDescription: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  stepStatus: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedIcon: {
    fontSize: 20,
  },
  failedIcon: {
    fontSize: 20,
  },
  pendingIcon: {
    fontSize: 20,
  },
  requiredBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.warning,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  requiredText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  documentsSection: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  documentCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  documentInfo: {
    marginBottom: theme.spacing.md,
  },
  documentType: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  documentName: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  documentStatus: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  documentStatusText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  uploadButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.base,
    alignSelf: 'flex-start',
  },
  uploadButtonText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.medium,
  },
  submitSection: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  submitNote: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.md,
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
    maxHeight: '80%',
    ...theme.shadows.xl,
  },
  formSection: {
    padding: theme.spacing.lg,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  formTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  closeButton: {
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.textSecondary,
    padding: theme.spacing.xs,
  },
  formContent: {
    maxHeight: 400,
  },
  formRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  formGroup: {
    flex: 1,
    marginBottom: theme.spacing.md,
  },
  formLabel: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  formInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.base,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
  },
  submitButton: {
    marginTop: theme.spacing.lg,
  },
});

export default KYCScreen;
