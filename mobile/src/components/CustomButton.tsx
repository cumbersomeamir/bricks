import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { theme } from '../theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'small' | 'medium' | 'large';

interface CustomButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  disabled,
  ...props
}) => {
  const isDisabled = disabled || loading;

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: theme.borderRadius.base,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
    };

    if (fullWidth) {
      baseStyle.width = '100%';
    }

    // Size styles
    switch (size) {
      case 'small':
        baseStyle.paddingVertical = theme.spacing.sm;
        baseStyle.paddingHorizontal = theme.spacing.md;
        baseStyle.minHeight = 36;
        break;
      case 'large':
        baseStyle.paddingVertical = theme.spacing.lg;
        baseStyle.paddingHorizontal = theme.spacing.xl;
        baseStyle.minHeight = 56;
        break;
      default: // medium
        baseStyle.paddingVertical = theme.spacing.md;
        baseStyle.paddingHorizontal = theme.spacing.lg;
        baseStyle.minHeight = 48;
        break;
    }

    return baseStyle;
  };

  const getTextStyle = (): TextStyle => {
    const baseTextStyle: TextStyle = {
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: 'center',
    };

    // Size text styles
    switch (size) {
      case 'small':
        baseTextStyle.fontSize = theme.typography.fontSize.sm;
        break;
      case 'large':
        baseTextStyle.fontSize = theme.typography.fontSize.lg;
        break;
      default: // medium
        baseTextStyle.fontSize = theme.typography.fontSize.base;
        break;
    }

    return baseTextStyle;
  };

  const getVariantStyles = () => {
    const buttonStyle = getButtonStyle();
    const textStyle = getTextStyle();

    switch (variant) {
      case 'primary':
        return {
          button: {
            ...buttonStyle,
            backgroundColor: isDisabled ? theme.colors.textTertiary : theme.components.button.primary.backgroundColor,
          },
          text: {
            ...textStyle,
            color: theme.components.button.primary.textColor,
          },
        };

      case 'secondary':
        return {
          button: {
            ...buttonStyle,
            backgroundColor: isDisabled ? theme.colors.textTertiary : theme.components.button.secondary.backgroundColor,
            borderWidth: 1,
            borderColor: isDisabled ? theme.colors.textTertiary : theme.components.button.secondary.borderColor,
          },
          text: {
            ...textStyle,
            color: isDisabled ? theme.colors.textInverse : theme.components.button.secondary.textColor,
          },
        };

      case 'outline':
        return {
          button: {
            ...buttonStyle,
            backgroundColor: theme.components.button.outline.backgroundColor,
            borderWidth: 1,
            borderColor: isDisabled ? theme.colors.textTertiary : theme.components.button.outline.borderColor,
          },
          text: {
            ...textStyle,
            color: isDisabled ? theme.colors.textTertiary : theme.components.button.outline.textColor,
          },
        };

      case 'ghost':
        return {
          button: {
            ...buttonStyle,
            backgroundColor: theme.components.button.ghost.backgroundColor,
          },
          text: {
            ...textStyle,
            color: isDisabled ? theme.colors.textTertiary : theme.components.button.ghost.textColor,
          },
        };

      case 'danger':
        return {
          button: {
            ...buttonStyle,
            backgroundColor: isDisabled ? theme.colors.textTertiary : theme.components.button.danger.backgroundColor,
          },
          text: {
            ...textStyle,
            color: theme.components.button.danger.textColor,
          },
        };

      default:
        return {
          button: buttonStyle,
          text: textStyle,
        };
    }
  };

  const renderButtonContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size={size === 'small' ? 'small' : 'small'}
          color={variant === 'primary' || variant === 'danger' ? theme.colors.textInverse : theme.colors.primary}
        />
      );
    }

    return (
      <>
        {leftIcon && <View style={styles.iconContainer}>{leftIcon}</View>}
        <Text style={[getVariantStyles().text, textStyle]}>{title}</Text>
        {rightIcon && <View style={styles.iconContainer}>{rightIcon}</View>}
      </>
    );
  };

  const variantStyles = getVariantStyles();

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        style={[variantStyles.button, style]}
        disabled={isDisabled}
        activeOpacity={0.8}
        {...props}
      >
        <LinearGradient
          colors={isDisabled ? [theme.colors.textTertiary, theme.colors.textTertiary] : ['#2563EB', '#1D4ED8']}
          style={[variantStyles.button, { backgroundColor: 'transparent' }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {renderButtonContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[variantStyles.button, style]}
      disabled={isDisabled}
      activeOpacity={0.8}
      {...props}
    >
      {renderButtonContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    marginHorizontal: theme.spacing.xs,
  },
});

export default CustomButton;
