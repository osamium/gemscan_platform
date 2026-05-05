import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const AlertModal = ({ message = "", duration = 3000, type = "info", onClose }) => {
    const [visible, setVisible] = useState(false);
    // useRef is used for the animation value to prevent it from resetting on re-renders
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        let timer;
        if (message) {
            setVisible(true);
            // Fade in animation
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }).start();

            // Set a timer to hide the alert
            timer = setTimeout(() => {
                // Fade out animation
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }).start(() => {
                    setVisible(false);
                    if (onClose) onClose();
                });
            }, duration);
        }

        // Cleanup function to clear the timer if the component unmounts
        // or if the message changes before the timer finishes.
        return () => clearTimeout(timer);

    }, [message, duration, onClose, fadeAnim]);

    if (!visible) return null;

    const typeContainerStyles = {
        info: styles.infoContainer,
        success: styles.successContainer,
        error: styles.errorContainer,
        warning: styles.warningContainer,
    };

    const typeTextStyles = {
        warning: styles.warningText,
    };

    return (
        // The outer view handles positioning the alert at the bottom of the screen.
        <View style={styles.positioningContainer}>
            {/* The Animated.View allows us to apply animations like opacity. */}
            <Animated.View
                style={[
                    styles.contentContainer,
                    typeContainerStyles[type] || styles.infoContainer, // Default to info style
                    { opacity: fadeAnim }, // Apply the fade animation
                ]}
            >
                <Text style={[styles.messageText, typeTextStyles[type]]}>
                    {message}
                </Text>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    positioningContainer: {
        position: 'absolute',
        bottom: 50,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 2000,
    },
    contentContainer: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        marginHorizontal: 16,
    },
    messageText: {
        color: 'white',
        fontSize: 16,
        textAlign: 'center',
        fontWeight: '500',
    },
    infoContainer: {
        backgroundColor: '#2563EB',
    },
    successContainer: {
        backgroundColor: '#16A34A',
    },
    errorContainer: {
        backgroundColor: '#DC2626',
    },
    warningContainer: {
        backgroundColor: '#FBBF24',
    },
    warningText: {
        color: '#1F2937',
    },
});

export default AlertModal;