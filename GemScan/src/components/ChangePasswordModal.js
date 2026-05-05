import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import { API_URL } from '../config';

const ChangePasswordModal = ({ userId, username, onClose }) => {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const validatePassword = (password) => {
        if (password.length < 8) return "Password must be at least 8 characters long.";
        if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
        if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
        if (!/\d/.test(password)) return "Password must contain at least one number.";
        return "";
    };

    const handleSubmit = async () => {
        if (isLoading) return;
        setError("");
        setSuccess("");

        if (!currentPassword || !newPassword) {
            setError("❌ All fields are required.");
            return;
        }

        const validationMessage = validatePassword(newPassword);
        if (validationMessage) {
            setError(`❌ ${validationMessage}`);
            return;
        }

        setIsLoading(true);
        try {
            await axios.post(`${API_URL}/auth/set_credentials`, {
                user_id: userId,
                username,
                password: newPassword,
                current_password: currentPassword,
            });

            setSuccess("✅ Password changed successfully.");
            setCurrentPassword("");
            setNewPassword("");
            setTimeout(onClose, 1500);
        } catch (err) {
            const apiError = err.response?.data?.error || "Failed to change password. Please try again.";
            setError(`❌ ${apiError}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.title}>Change Password</Text>
                <TextInput
                    secureTextEntry
                    placeholder="Current Password"
                    placeholderTextColor="#9CA3AF"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    style={styles.input}
                />
                <TextInput
                    secureTextEntry
                    placeholder="New Password"
                    placeholderTextColor="#9CA3AF"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    style={styles.input}
                />
                <Text style={styles.guideline}>
                    Password must be at least 8 characters and include uppercase, lowercase, and a number.
                </Text>

                {error && <Text style={styles.errorText}>{error}</Text>}
                {success && <Text style={styles.successText}>{success}</Text>}

                <View style={styles.buttonContainer}>
                    <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={isLoading || !currentPassword || !newPassword}
                        style={[styles.saveButton, (isLoading || !currentPassword || !newPassword) && styles.disabledButton]}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>Save</Text>
                        )}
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
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 16,
        textAlign: 'center',
    },
    input: {
        width: '100%',
        padding: 12,
        marginBottom: 16,
        borderRadius: 6,
        backgroundColor: '#374151', // bg-gray-700
        color: 'white',
        fontSize: 16,
    },
    guideline: {
        fontSize: 14,
        color: '#9CA3AF', // text-gray-400
        textAlign: 'center',
        marginBottom: 12,
        paddingHorizontal: 8,
    },
    errorText: {
        color: '#F87171', // text-red-400
        marginBottom: 16,
        textAlign: 'center',
        fontSize: 16,
    },
    successText: {
        color: '#4ADE80', // text-green-400
        marginBottom: 16,
        textAlign: 'center',
        fontSize: 16,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
    },
    cancelButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#4B5563', // bg-gray-600
        borderRadius: 6,
    },
    saveButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#9333ea', // bg-purple-600
        borderRadius: 6,
    },
    disabledButton: {
        backgroundColor: '#4B5563',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default ChangePasswordModal;