import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const ConfirmModal = ({ title, message, statusMessage, onConfirm, onCancel, countdownSeconds = 5 }) => {
    const [countdown, setCountdown] = useState(countdownSeconds);

    useEffect(() => {
        if (countdown <= 0) return;
        const timerId = setTimeout(() => setCountdown(countdown - 1), 1000);
        return () => clearTimeout(timerId);
    }, [countdown]);

    return (
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.message}>{message}</Text>

                {statusMessage && (
                    <Text style={[
                        styles.statusMessage,
                        statusMessage.startsWith('✅') ? styles.successText : styles.errorText
                    ]}>
                        {statusMessage}
                    </Text>
                )}

                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        onPress={onCancel}
                        style={styles.cancelButton}
                    >
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={onConfirm}
                        disabled={countdown > 0}
                        style={[
                            styles.confirmButton,
                            countdown > 0 && styles.disabledButton
                        ]}
                    >
                        <Text style={styles.buttonText}>
                            {countdown > 0 ? `Confirm (${countdown})` : "Confirm"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        zIndex: 1000,
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#1f2937', // bg-gray-800
        borderRadius: 8,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 16,
        textAlign: 'center',
    },
    message: {
        marginBottom: 24,
        textAlign: 'center',
        color: '#d1d5db', // Lighter gray text
        fontSize: 16,
        lineHeight: 24,
    },
    statusMessage: {
        marginBottom: 16,
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '500',
    },
    successText: {
        color: '#4ADE80', // text-green-400
    },
    errorText: {
        color: '#F87171', // text-red-400
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
    },
    cancelButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#4B5563', // bg-gray-600
        borderRadius: 6,
    },
    confirmButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#DC2626', // bg-red-600
        borderRadius: 6,
    },
    disabledButton: {
        backgroundColor: '#F87171', // bg-red-400
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default ConfirmModal;