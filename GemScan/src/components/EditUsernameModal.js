import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ActivityIndicator
} from 'react-native';
import axios from 'axios';
import { API_URL } from '../config';

const EditUsernameModal = ({ userId, currentUsername, onClose, onUpdate }) => {
    const [newUsername, setNewUsername] = useState(currentUsername);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if (isLoading) return;
        setError("");
        setSuccess("");

        if (!newUsername.trim()) {
            setError("❌ Username cannot be empty.");
            return;
        }

        if (newUsername === currentUsername) {
            setError("❌ New username is the same as the current one.");
            return;
        }

        setIsLoading(true);
        try {
            await axios.post(`${API_URL}/auth/set_credentials`, {
                user_id: userId,
                username: newUsername,
                password: currentUsername,
            });

            setSuccess("✅ Username updated successfully.");
            onUpdate(newUsername);
            setTimeout(onClose, 1500);
        } catch (err) {
            setError("❌ Failed to update username. It might already be taken.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.title}>Edit Username</Text>
                <TextInput
                    style={styles.input}
                    value={newUsername}
                    onChangeText={setNewUsername}
                    placeholder="New Username"
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="none"
                />

                {error && <Text style={styles.errorText}>{error}</Text>}
                {success && <Text style={styles.successText}>{success}</Text>}

                <View style={styles.buttonContainer}>
                    <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleSubmit}
                        style={[styles.saveButton, isLoading && styles.disabledButton]}
                        disabled={isLoading || !newUsername.trim()}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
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
        backgroundColor: '#1f2937',
        borderRadius: 8,
        padding: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 24,
        textAlign: 'center',
    },
    input: {
        width: '100%',
        padding: 12,
        marginBottom: 16,
        borderRadius: 6,
        backgroundColor: '#374151',
        color: 'white',
        fontSize: 16,
    },
    errorText: {
        color: '#F87171',
        marginBottom: 16,
        textAlign: 'center',
        fontSize: 16,
    },
    successText: {
        color: '#4ADE80',
        marginBottom: 16,
        textAlign: 'center',
        fontSize: 16,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
        marginTop: 8,
    },
    cancelButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#4B5563',
        borderRadius: 6,
    },
    saveButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#9333ea',
        borderRadius: 6,
    },
    disabledButton: {
        backgroundColor: '#6b7280',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default EditUsernameModal;