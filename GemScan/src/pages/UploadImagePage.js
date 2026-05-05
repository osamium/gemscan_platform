import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    FlatList,
    Image,
    Dimensions,
    StatusBar,
} from 'react-native';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import ImageZoom from 'react-native-image-pan-zoom';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_URL } from '../config';

import AddPatientModal from '../components/AddPatientModal';
import AlertModal from '../components/AlertModal';
import Icon from 'react-native-vector-icons/Ionicons';

const UploadImagePage = () => {
    const navigation = useNavigation();
    const [files, setFiles] = useState([]);
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [profile, setProfile] = useState({});
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');
    const [isLoading, setIsLoading] = useState(false);
    const [userId, setUserId] = useState(null);
    const [isPatientModalVisible, setIsPatientModalVisible] = useState(false);
    const [previewUri, setPreviewUri] = useState(null);

    useEffect(() => {
        const init = async () => {
            const id = await AsyncStorage.getItem('user_id');
            if (id) {
                setUserId(id);
                fetchUserInfo(id);
                fetchPatients(id);
            } else {
                navigation.navigate('Login');
            }
        };
        init();
    }, [navigation]);

    const fetchUserInfo = async (id) => {
        try {
            const res = await axios.get(`${API_URL}/auth/check_user_info?user_id=${id}`);
            setProfile(res.data);
        } catch (error) {
            showAlert('❌ Failed to fetch user profile.', 'error');
        }
    };

    const fetchPatients = async (id) => {
        try {
            const res = await axios.get(`${API_URL}/api/patient/${id}`);
            setPatients(res.data);
        } catch (error) {
            showAlert('❌ Failed to fetch patient list.', 'error');
        }
    };

    const handleUpload = async () => {
        if (!files.length) return showAlert('⚠️ Please select at least one image.', 'warning');
        if (files.length > 5) return showAlert('⚠️ You can upload a maximum of 5 images.', 'warning');
        if (profile.role !== 'personal' && !selectedPatient) return showAlert('⚠️ Please select a patient.', 'warning');

        setIsLoading(true);
        const form = new FormData();

        files.forEach((file) => {
            // FIX #1: Use file.mimeType instead of file.type
            form.append('images', {
                uri: file.uri,
                name: file.fileName || `upload_${Date.now()}.jpg`,
                type: file.mimeType || 'image/jpeg', // Corrected line
            });
        });

        try {
            // FIX #2: Remove the transformRequest property
            const res = await axios.post(`${API_URL}/api/upload/image`, form, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            await AsyncStorage.setItem('imageResults', JSON.stringify(res.data));
            showAlert('✅ Images uploaded successfully. Redirecting...', 'success');

            setTimeout(() => {
                navigation.navigate('ImageResult', { patientId: selectedPatient || 'myself' });
            }, 1500);

        } catch (err) {
            console.error("Upload error:", err.response ? err.response.data : err.message);
            showAlert('❌ Upload failed. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const pickImages = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 1,
        });

        if (!result.canceled) {
            const newFiles = [...files, ...result.assets];
            if (newFiles.length > 5) {
                showAlert('⚠️ You can select a maximum of 5 images.', 'warning');
            }
            const uniqueFiles = newFiles.filter((file, index, self) =>
                index === self.findIndex((f) => f.uri === file.uri)
            );
            setFiles(uniqueFiles.slice(0, 5));
        }
    };

    const removeImage = (uriToRemove) => {
        setFiles((prevFiles) => prevFiles.filter(file => file.uri !== uriToRemove));
    };

    const showAlert = (message, type = 'info') => {
        setAlertMessage(message);
        setAlertType(type);
    };

    const selectedPatientInfo = patients.find(p => p.id === selectedPatient);

    const PatientSelectionModal = () => (
        <View style={styles.modalOverlay}>
            <View style={styles.patientModalContent}>
                <Text style={styles.modalTitle}>Select a Patient</Text>
                <FlatList
                    data={patients}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.modalOption}
                            onPress={() => {
                                setSelectedPatient(item.id);
                                setIsPatientModalVisible(false);
                            }}
                        >
                            <Text style={styles.modalOptionText}>{item.name} ({item.relationship})</Text>
                        </TouchableOpacity>
                    )}
                />
                <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={() => setIsPatientModalVisible(false)}
                >
                    <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.mainContainer}>
            <StatusBar barStyle="light-content" />
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <Text style={styles.title}>Upload Images</Text>

                {profile.role !== 'personal' && (
                    <View style={styles.patientSection}>
                        <Text style={styles.label}>Select Patient:</Text>
                        <TouchableOpacity
                            style={styles.dropdownButton}
                            onPress={() => setIsPatientModalVisible(true)}
                        >
                            <Text style={styles.dropdownButtonText}>
                                {selectedPatientInfo ? `${selectedPatientInfo.name} (${selectedPatientInfo.relationship})` : '-- Select a Patient --'}
                            </Text>
                            <Icon name="chevron-down-outline" size={20} color="#E5E7EB" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.addPatientButton}
                            onPress={() => setShowAddModal(true)}
                        >
                            <Text style={styles.addPatientButtonText}>+ Add New Patient</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <TouchableOpacity style={styles.fileInput} onPress={pickImages}>
                    <Icon name="camera-outline" size={22} color="#fff" />
                    <Text style={styles.fileInputText}>Choose Images (Max 5)</Text>
                </TouchableOpacity>

                {files.length > 0 && (
                    <View style={styles.imageGridContainer}>
                        {files.map((file) => (
                            <TouchableOpacity key={file.uri} onPress={() => setPreviewUri(file.uri)}>
                                <View style={styles.previewWrapper}>
                                    <Image source={{ uri: file.uri }} style={styles.imagePreview} />
                                    <TouchableOpacity
                                        style={styles.removeIcon}
                                        onPress={(e) => {
                                            e.stopPropagation();
                                            removeImage(file.uri);
                                        }}
                                    >
                                        <Icon name="close" size={16} color="#fff" />
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                <TouchableOpacity
                    onPress={handleUpload}
                    disabled={isLoading || files.length === 0}
                    style={[styles.uploadButton, (isLoading || files.length === 0) && styles.disabledButton]}
                >
                    {isLoading ? (
                        <>
                            <ActivityIndicator size="small" color="#fff" />
                            <Text style={styles.uploadButtonText}>Uploading...</Text>
                        </>
                    ) : (
                        <>
                            <Icon name="cloud-upload-outline" size={22} color="#fff" />
                            <Text style={styles.uploadButtonText}>Upload</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>

            {isPatientModalVisible && <PatientSelectionModal />}

            {/* --- FIX START --- */}
            {/* The 'onAdd' prop now has the correct function instead of '...' */}
            {showAddModal && (
                <AddPatientModal
                    onClose={() => setShowAddModal(false)}
                    onAdd={async (patientData) => {
                        try {
                            await axios.post(`${API_URL}/api/patient`, { user_id: userId, ...patientData });
                            fetchPatients(userId);
                        } catch (error) {
                            showAlert('❌ Failed to add new patient.', 'error');
                        } finally {
                            setShowAddModal(false);
                        }
                    }}
                />
            )}
            {/* --- FIX END --- */}

            {alertMessage && <AlertModal message={alertMessage} type={alertType} onClose={() => setAlertMessage('')} />}

            {previewUri && (
                <View style={styles.modalOverlay}>
                    <TouchableOpacity
                        style={styles.previewModalClose}
                        onPress={() => setPreviewUri(null)}
                    >
                        <Icon name="close" size={35} color="#fff" />
                    </TouchableOpacity>
                    <ImageZoom
                        cropWidth={Dimensions.get("window").width}
                        cropHeight={Dimensions.get("window").height}
                        imageWidth={Dimensions.get("window").width}
                        imageHeight={Dimensions.get("window").height}
                        minScale={1}
                        maxScale={5}
                        enableSwipeDown
                        onSwipeDown={() => setPreviewUri(null)}
                    >
                        <Image
                            source={{ uri: previewUri }}
                            style={{
                                width: '100%',
                                height: '100%',
                                resizeMode: "contain",
                            }}
                        />
                    </ImageZoom>
                </View>
            )}
        </View>
    );
};


const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '#111827',
    },
    scrollContainer: {
        flexGrow: 1,
        padding: 24,
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 24,
        textAlign: 'center',
    },
    patientSection: {
        width: '100%',
        maxWidth: 400,
        marginBottom: 16,
    },
    label: {
        color: 'white',
        marginBottom: 8,
        fontSize: 16,
    },
    dropdownButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1f2937',
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 8,
    },
    dropdownButtonText: {
        color: 'white',
        fontSize: 16,
    },
    addPatientButton: {
        marginTop: 12,
        backgroundColor: '#4f46e5',
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addPatientButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    fileInput: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        maxWidth: 400,
        padding: 12,
        marginBottom: 16,
        backgroundColor: '#374151',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#4b5563',
    },
    fileInputText: {
        color: 'white',
        marginLeft: 8,
        fontSize: 16,
    },
    uploadButton: {
        flexDirection: 'row',
        width: '100%',
        maxWidth: 400,
        paddingVertical: 12,
        paddingHorizontal: 24,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        backgroundColor: '#9333ea',
        marginTop: 16,
    },
    disabledButton: {
        backgroundColor: '#6b7280',
    },
    uploadButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 8,
    },
    imageGridContainer: {
        width: '100%',
        maxWidth: 400,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginBottom: 16,
    },
    previewWrapper: {
        position: 'relative',
        margin: 6,
    },
    imagePreview: {
        width: 100,
        height: 100,
        borderRadius: 10,
    },
    removeIcon: {
        position: 'absolute',
        top: -8,
        right: -8,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#ef4444',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#111827',
    },
    modalOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        padding: 16,
    },
    patientModalContent: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#1f2937',
        borderRadius: 8,
        padding: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 15,
        textAlign: 'center',
    },
    modalOption: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#374151',
    },
    modalOptionText: {
        color: '#d1d5db',
        fontSize: 16,
        textAlign: 'center',
    },
    modalCloseButton: {
        marginTop: 15,
        backgroundColor: '#4B5563',
        borderRadius: 8,
        padding: 12,
    },
    buttonText: {
        color: 'white',
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 16,
    },
    previewModalClose: {
        position: "absolute",
        top: 50,
        right: 20,
        zIndex: 10,
        padding: 10,
        backgroundColor: "rgba(0,0,0,0.4)",
        borderRadius: 25,
    },
});

export default UploadImagePage;