import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

const EditNotesModal = ({ initialNotes, onSave, onCancel }) => {
    const [notes, setNotes] = useState(initialNotes || "");

    const handleSave = () => {
        onSave(notes);
    };

    return (
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.title}>Edit Notes</Text>
                <TextInput
                    style={styles.notesInput}
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Edit patient notes here..."
                    placeholderTextColor="#9CA3AF"
                    multiline={true} // Enables multi-line input
                    textAlignVertical="top" // Aligns text to the top for a proper textarea feel
                />
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        onPress={onCancel}
                        style={styles.cancelButton}
                    >
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleSave} // *** FIX: Changed onClick to onPress ***
                        style={styles.saveButton}
                    >
                        <Text style={styles.buttonText}>Save</Text>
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
        maxWidth: 500, // max-w-lg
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
    notesInput: {
        width: '100%',
        height: 180, // h-48
        padding: 12,
        borderRadius: 6,
        backgroundColor: '#374151', // bg-gray-700
        color: 'white',
        fontSize: 16,
        textAlignVertical: 'top',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
        marginTop: 16,
    },
    cancelButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#4B5563', // bg-gray-600
        borderRadius: 6,
    },
    saveButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#9333ea', // bg-purple-600
        borderRadius: 6,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default EditNotesModal;
