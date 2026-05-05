import React, { useState, useEffect } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, Platform, ActivityIndicator
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import { API_URL } from '../config';

const AdminEditPatientModal = ({ adminId, patient, onClose, onUpdate }) => {
    const [name, setName] = useState("");
    const [dob, setDob] = useState(null);
    const [medicalInfo, setMedicalInfo] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);

    useEffect(() => {
        if (patient) {
            setName(patient.name);
            setDob(patient.dob ? new Date(patient.dob) : null);
            setMedicalInfo(patient.medical_info || "");
        }
    }, [patient]);

    const handleSubmit = async () => {
        if (!name.trim()) {
            setError("❌ Name is required.");
            return;
        }
        setIsLoading(true);
        setError("");
        try {
            await axios.post(`${API_URL}/admin/edit_patient`, {
                admin_id: adminId,
                patient_id: patient.id,
                name,
                // Format the Date object back to a 'YYYY-MM-DD' string for the API
                dob: dob ? dob.toISOString().split('T')[0] : null,
                medical_info: medicalInfo,
            });
            setSuccess("✅ Patient updated successfully.");
            onUpdate();
            setTimeout(onClose, 2000);
        } catch (err) {
            setError("❌ Failed to update patient.");
        } finally {
            setIsLoading(false);
        }
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setDob(selectedDate);
        }
    };

    return (
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.title}>Admin: Edit Patient</Text>

                <Text style={styles.label}>Name:</Text>
                <TextInput value={name} onChangeText={setName} style={styles.input} />

                <Text style={styles.label}>Date of Birth:</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
                    <Text style={{ color: dob ? 'white' : '#9CA3AF' }}>
                        {dob ? dob.toLocaleDateString() : 'Select a date'}
                    </Text>
                </TouchableOpacity>

                {showDatePicker && (
                    <DateTimePicker
                        value={dob || new Date()}
                        mode="date"
                        display="spinner"
                        onChange={onDateChange}
                    />
                )}

                <Text style={styles.label}>Medical Info:</Text>
                <TextInput
                    value={medicalInfo}
                    onChangeText={setMedicalInfo}
                    style={[styles.input, styles.textArea]}
                    multiline
                />

                {error && <Text style={styles.errorText}>{error}</Text>}
                {success && <Text style={styles.successText}>{success}</Text>}

                <View style={styles.buttonContainer}>
                    <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={isLoading}
                        style={[styles.saveButton, isLoading && styles.disabledButton]}
                    >
                        {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center', alignItems: 'center', padding: 16, zIndex: 1000,
    },
    modalContent: {
        width: '100%', maxWidth: 400, backgroundColor: '#1f2937',
        borderRadius: 8, padding: 24,
    },
    title: {
        fontSize: 24, fontWeight: 'bold', color: 'white',
        marginBottom: 24, textAlign: 'center',
    },
    label: {
        fontSize: 16, color: '#D1D5DB', marginBottom: 4,
    },
    input: {
        width: '100%', paddingVertical: 12, paddingHorizontal: 16,
        marginBottom: 16, borderRadius: 6, backgroundColor: '#374151',
        color: 'white', fontSize: 16,
    },
    textArea: {
        height: 100, textAlignVertical: 'top',
    },
    errorText: {
        color: '#F87171', marginBottom: 16, textAlign: 'center', fontSize: 16,
    },
    successText: {
        color: '#4ADE80', marginBottom: 16, textAlign: 'center', fontSize: 16,
    },
    buttonContainer: {
        flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginTop: 8,
    },
    cancelButton: {
        paddingVertical: 10, paddingHorizontal: 20, backgroundColor: '#4B5563', borderRadius: 6,
    },
    saveButton: {
        paddingVertical: 10, paddingHorizontal: 20, backgroundColor: '#9333ea', borderRadius: 6,
    },
    disabledButton: {
        backgroundColor: '#6b7280',
    },
    buttonText: {
        color: 'white', fontSize: 16, fontWeight: '600',
    },
});

export default AdminEditPatientModal;