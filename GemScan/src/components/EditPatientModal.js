import React, { useState, useEffect } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

const EditPatientModal = ({ patient, onUpdate, onClose }) => {
    const [name, setName] = useState("");
    const [dob, setDob] = useState(null);
    const [medicalInfo, setMedicalInfo] = useState("");
    const [relationship, setRelationship] = useState("personal");
    const [showDatePicker, setShowDatePicker] = useState(false);

    // This effect runs when the component receives a patient object
    // and populates the form with the existing data.
    useEffect(() => {
        if (patient) {
            setName(patient.name || "");
            // Convert the date string from the server into a Date object
            setDob(patient.dob ? new Date(patient.dob) : null);
            setMedicalInfo(patient.medical_info || "");
            setRelationship(patient.relationship || "personal");
        }
    }, [patient]);

    const handleSubmit = () => {
        if (!name.trim()) return;
        onUpdate({
            patient_id: patient.id,
            name,
            // Format the Date object back to a 'YYYY-MM-DD' string for the API
            dob: dob ? dob.toISOString().split('T')[0] : null,
            medical_info: medicalInfo,
            relationship,
        });
        onClose();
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
                <Text style={styles.title}>Edit Patient</Text>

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

                <Text style={styles.label}>Relationship:</Text>
                <View style={styles.relationshipContainer}>
                    <TouchableOpacity
                        style={[styles.relationshipButton, relationship === 'personal' && styles.selectedButton]}
                        onPress={() => setRelationship('personal')}
                    >
                        <Text style={styles.relationshipButtonText}>Personal</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.relationshipButton, relationship === 'relative' && styles.selectedButton]}
                        onPress={() => setRelationship('relative')}
                    >
                        <Text style={styles.relationshipButtonText}>Relative</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.buttonContainer}>
                    <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSubmit} style={styles.saveButton}>
                        <Text style={styles.buttonText}>Save</Text>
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
    relationshipContainer: {
        flexDirection: 'row',
        backgroundColor: '#374151',
        borderRadius: 6,
        marginBottom: 16,
    },
    relationshipButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 6,
    },
    selectedButton: {
        backgroundColor: '#9333ea',
    },
    relationshipButtonText: {
        color: 'white',
        textAlign: 'center',
        fontWeight: '600',
        fontSize: 16,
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
    buttonText: {
        color: 'white', fontSize: 16, fontWeight: '600',
    },
});

export default EditPatientModal;