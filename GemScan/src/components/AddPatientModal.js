import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

const AddPatientModal = ({ onAdd, onClose, defaultName = "" }) => {
    const [name, setName] = useState(defaultName);
    const [dob, setDob] = useState(null);
    const [medicalInfo, setMedicalInfo] = useState("");
    const [errors, setErrors] = useState({});

    const [showDatePicker, setShowDatePicker] = useState(false);

    const handleSubmit = () => {
        const newErrors = {};
        if (!name.trim()) newErrors.name = "Name is required.";
        if (!dob) newErrors.dob = "Date of Birth is required.";

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            // Format the date to a simple string like YYYY-MM-DD
            onAdd({ name, dob: dob.toISOString().split('T')[0], medical_info: medicalInfo });
            onClose();
        }
    };

    // Function to handle date changes from the picker
    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios'); // On iOS, the picker is a modal, so we manage visibility
        if (selectedDate) {
            setDob(selectedDate);
            setErrors(prev => ({ ...prev, dob: null })); // Clear DOB error on selection
        }
    };

    return (
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.title}>Add New Patient</Text>

                <Text style={styles.label}>Name:</Text>
                <TextInput
                    placeholder="Full Name"
                    placeholderTextColor="#9CA3AF"
                    value={name}
                    onChangeText={setName}
                    style={styles.input}
                />
                {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

                <Text style={styles.label}>Date of Birth:</Text>
                {/* This button opens the date picker */}
                <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
                    <Text style={{ color: dob ? 'white' : '#9CA3AF' }}>
                        {dob ? dob.toLocaleDateString() : 'Select a date'}
                    </Text>
                </TouchableOpacity>
                {errors.dob && <Text style={styles.errorText}>{errors.dob}</Text>}

                {/* The actual DateTimePicker component */}
                {showDatePicker && (
                    <DateTimePicker
                        value={dob || new Date()}
                        mode="date"
                        display="spinner" // Or "default", "calendar"
                        onChange={onDateChange}
                    />
                )}

                <Text style={styles.label}>Medical Info (Optional):</Text>
                <TextInput
                    placeholder="e.g., Allergies, conditions..."
                    placeholderTextColor="#9CA3AF"
                    value={medicalInfo}
                    onChangeText={setMedicalInfo}
                    style={[styles.input, styles.textArea]}
                    multiline={true}
                />

                <View style={styles.buttonContainer}>
                    <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSubmit} style={styles.addButton}>
                        <Text style={styles.buttonText}>Add</Text>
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
        marginBottom: 16,
        textAlign: 'center',
    },
    label: {
        fontSize: 16,
        color: '#D1D5DB',
        marginBottom: 4,
    },
    input: {
        width: '100%',
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginBottom: 4,
        borderRadius: 6,
        backgroundColor: '#374151',
        color: 'white',
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    errorText: {
        color: '#F87171',
        fontSize: 14,
        marginBottom: 12,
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
        backgroundColor: '#4B5563',
        borderRadius: 6,
    },
    addButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#9333ea',
        borderRadius: 6,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default AddPatientModal;