import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Linking,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { API_URL } from '../config';

function ResetPasswordPage() {
    const navigation = useNavigation();
    const route = useRoute();

    const [token, setToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    useEffect(() => {
        if (route.params?.token) {
            setToken(route.params.token);
        } else {
            // fallback: try to parse from deep link
            Linking.getInitialURL().then((url) => {
                const match = url?.match(/token=([^&]+)/);
                if (match) setToken(match[1]);
            });
        }
    }, [route.params]);

    const validatePassword = (password) => {
        if (password.length < 8) return 'Password must be at least 8 characters long.';
        if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
        if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
        if (!/\d/.test(password)) return 'Password must contain at least one number.';
        return '';
    };

    const handleReset = async () => {
        const validationMessage = validatePassword(newPassword);
        if (validationMessage) {
            setPasswordError(validationMessage);
            return;
        }

        setLoading(true);
        setPasswordError('');
        try {
            await axios.post(`${API_URL}/auth/reset_password`, {
                reset_token: token,
                new_password: newPassword,
            });
            setMessage('✅ Password has been reset successfully. You can now log in.');
            setTimeout(() => navigation.navigate('Login'), 4000);
        } catch (err) {
            setMessage(
                '❌ Error: ' + (err.response?.data?.error || 'Could not reset password.')
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.card}>
                <Text style={styles.title}>Reset Password</Text>

                <TextInput
                    secureTextEntry
                    placeholder="Enter new password"
                    placeholderTextColor="#aaa"
                    style={styles.input}
                    value={newPassword}
                    onChangeText={(text) => {
                        setNewPassword(text);
                        if (passwordError) setPasswordError('');
                    }}
                />

                <Text style={styles.helperText}>
                    Password must be at least 8 characters and include uppercase, lowercase, and a number.
                </Text>

                {newPassword && passwordError !== '' && (
                    <Text style={styles.error}>{passwordError}</Text>
                )}

                <TouchableOpacity
                    onPress={handleReset}
                    disabled={!newPassword || loading}
                    style={[
                        styles.button,
                        (!newPassword || loading) ? styles.buttonDisabled : styles.buttonEnabled,
                    ]}
                >
                    <Text style={styles.buttonText}>
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </Text>
                </TouchableOpacity>

                {message !== '' && (
                    <View style={styles.messageBox}>
                        <Text style={styles.message}>{message}</Text>
                        {message.includes('successfully') && (
                            <Text style={styles.linkText} onPress={() => navigation.navigate('Login')}>
                                Go to login now
                            </Text>
                        )}
                    </View>
                )}
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#111827',
        justifyContent: 'center',
        padding: 16,
    },
    card: {
        backgroundColor: '#1f2937',
        padding: 20,
        borderRadius: 10,
    },
    title: {
        fontSize: 22,
        color: '#fff',
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
    },
    input: {
        backgroundColor: '#374151',
        color: '#fff',
        borderRadius: 6,
        padding: 12,
        marginBottom: 8,
    },
    helperText: {
        color: '#9ca3af',
        fontSize: 13,
        textAlign: 'center',
        marginBottom: 6,
    },
    error: {
        color: '#f87171',
        textAlign: 'center',
        fontSize: 13,
        marginBottom: 8,
    },
    button: {
        paddingVertical: 12,
        borderRadius: 6,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonEnabled: {
        backgroundColor: '#16a34a',
    },
    buttonDisabled: {
        backgroundColor: '#4b5563',
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
    },
    messageBox: {
        marginTop: 16,
        alignItems: 'center',
    },
    message: {
        color: '#facc15',
        textAlign: 'center',
        fontSize: 14,
    },
    linkText: {
        color: '#c084fc',
        marginTop: 6,
        textDecorationLine: 'underline',
        fontSize: 14,
    },
});

export default ResetPasswordPage;
