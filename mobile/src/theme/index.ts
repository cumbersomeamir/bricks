export const theme = {
  colors: {
    // Primary colors
    primary: '#2563EB',
    primaryDark: '#1D4ED8',
    primaryLight: '#3B82F6',
    
    // Secondary colors
    secondary: '#10B981',
    secondaryDark: '#059669',
    secondaryLight: '#34D399',
    
    // Accent colors
    accent: '#F59E0B',
    accentDark: '#D97706',
    accentLight: '#FBBF24',
    
    // Success colors
    success: '#10B981',
    successDark: '#059669',
    successLight: '#34D399',
    
    // Warning colors
    warning: '#F59E0B',
    warningDark: '#D97706',
    warningLight: '#FBBF24',
    
    // Error colors
    error: '#EF4444',
    errorDark: '#DC2626',
    errorLight: '#F87171',
    
    // Info colors
    info: '#3B82F6',
    infoDark: '#2563EB',
    infoLight: '#60A5FA',
    
    // Neutral colors
    background: '#FFFFFF',
    surface: '#F8FAFC',
    card: '#FFFFFF',
    border: '#E2E8F0',
    divider: '#F1F5F9',
    
    // Text colors
    text: '#1E293B',
    textSecondary: '#64748B',
    textTertiary: '#94A3B8',
    textInverse: '#FFFFFF',
    
    // Status colors
    online: '#10B981',
    offline: '#6B7280',
    pending: '#F59E0B',
    processing: '#3B82F6',
    
    // Investment colors
    profit: '#10B981',
    loss: '#EF4444',
    neutral: '#6B7280',
    
    // Risk colors
    lowRisk: '#10B981',
    mediumRisk: '#F59E0B',
    highRisk: '#EF4444',
  },
  
  typography: {
    // Font families
    fontFamily: {
      regular: 'System',
      medium: 'System',
      bold: 'System',
      light: 'System',
    },
    
    // Font sizes
    fontSize: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      '2xl': 24,
      '3xl': 30,
      '4xl': 36,
      '5xl': 48,
      '6xl': 60,
    },
    
    // Line heights
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
    
    // Font weights
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
  },
  
  spacing: {
    // Base spacing units
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
    '3xl': 64,
    '4xl': 96,
    '5xl': 128,
  },
  
  borderRadius: {
    // Border radius values
    none: 0,
    sm: 4,
    base: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 32,
    full: 9999,
  },
  
  shadows: {
    // Shadow configurations
    sm: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    base: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: 0.2,
      shadowRadius: 12,
      elevation: 8,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 12,
      },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 12,
    },
  },
  
  // Animation configurations
  animation: {
    duration: {
      fast: 200,
      normal: 300,
      slow: 500,
    },
    easing: {
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
    },
  },
  
  // Layout configurations
  layout: {
    // Screen dimensions
    screen: {
      padding: 16,
      maxWidth: 400,
    },
    
    // Header configurations
    header: {
      height: 56,
      paddingHorizontal: 16,
    },
    
    // Tab bar configurations
    tabBar: {
      height: 60,
      paddingBottom: 8,
      paddingTop: 8,
    },
    
    // Card configurations
    card: {
      padding: 16,
      margin: 8,
      borderRadius: 12,
    },
    
    // Button configurations
    button: {
      height: 48,
      paddingHorizontal: 24,
      borderRadius: 8,
    },
    
    // Input configurations
    input: {
      height: 48,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderWidth: 1,
    },
  },
  
  // Component-specific themes
  components: {
    // Button variants
    button: {
      primary: {
        backgroundColor: '#2563EB',
        textColor: '#FFFFFF',
        borderColor: '#2563EB',
      },
      secondary: {
        backgroundColor: '#F8FAFC',
        textColor: '#2563EB',
        borderColor: '#2563EB',
      },
      outline: {
        backgroundColor: 'transparent',
        textColor: '#2563EB',
        borderColor: '#2563EB',
      },
      ghost: {
        backgroundColor: 'transparent',
        textColor: '#2563EB',
        borderColor: 'transparent',
      },
      danger: {
        backgroundColor: '#EF4444',
        textColor: '#FFFFFF',
        borderColor: '#EF4444',
      },
    },
    
    // Input variants
    input: {
      default: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
        textColor: '#1E293B',
        placeholderColor: '#94A3B8',
      },
      focused: {
        backgroundColor: '#FFFFFF',
        borderColor: '#2563EB',
        textColor: '#1E293B',
        placeholderColor: '#94A3B8',
      },
      error: {
        backgroundColor: '#FFFFFF',
        borderColor: '#EF4444',
        textColor: '#1E293B',
        placeholderColor: '#94A3B8',
      },
      disabled: {
        backgroundColor: '#F1F5F9',
        borderColor: '#E2E8F0',
        textColor: '#94A3B8',
        placeholderColor: '#CBD5E1',
      },
    },
    
    // Card variants
    card: {
      default: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
        shadow: 'base',
      },
      elevated: {
        backgroundColor: '#FFFFFF',
        borderColor: 'transparent',
        shadow: 'lg',
      },
      outlined: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
        shadow: 'none',
      },
    },
  },
};

export type Theme = typeof theme;
export default theme;
