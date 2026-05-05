import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { API_URL } from '../config';

function ForgotPasswordPage() {
    const [identifier, setIdentifier] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRequestToken = async () => {
        if (isLoading) return;
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/auth/forgot_password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier }),
            });

            if (!res.ok) throw new Error('Error sending reset email');

            setMessage('✅ A password reset link has been sent to your email.');
            setTimeout(() => setMessage(''), 900);
            setIdentifier('');
        } catch (err) {
            setMessage('❌ Error sending reset email.');
            setTimeout(() => setMessage(''), 900);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.container}>
                <View style={styles.card}>
                    <View style={styles.titleRow}>
                        <Feather name="key" size={26} color="#a78bfa" />
                        <Text style={styles.title}>Forgot Password</Text>
                    </View>

                    <TextInput
                        placeholder="Enter Username or Email"
                        placeholderTextColor="#aaa"
                        style={styles.input}
                        value={identifier}
                        onChangeText={setIdentifier}
                    />

                    <TouchableOpacity
                        style={[styles.button, isLoading && styles.buttonDisabled]}
                        onPress={handleRequestToken}
                        disabled={isLoading}
                    >
                        <Text style={styles.buttonText}>
                            {isLoading ? 'Sending...' : 'Send Reset Link'}
                        </Text>
                    </TouchableOpacity>

                    {message !== '' && (
                        <Text style={styles.message}>{message}</Text>
                    )}
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#111827',
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 16,
    },
    card: {
        backgroundColor: '#1f2937',
        borderRadius: 10,
        padding: 20,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginBottom: 20,
    },
    title: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    input: {
        backgroundColor: '#374151',
        color: '#fff',
        borderRadius: 6,
        padding: 12,
        marginBottom: 16,
    },
    button: {
        backgroundColor: '#8b5cf6',
        paddingVertical: 12,
        borderRadius: 6,
        alignItems: 'center',
    },
    buttonDisabled: {
        backgroundColor: '#4b5563',
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
    },
    message: {
        textAlign: 'center',
        color: '#facc15',
        marginTop: 16,
    },
});

export default ForgotPasswordPage;
