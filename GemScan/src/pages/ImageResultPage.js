import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Image,
    TextInput,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { API_URL } from '../config';

import AlertModal from '../components/AlertModal';
import ZoomImageViewer from '../components/ZoomImageViewer';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; // Using MaterialCommunityIcons for better icon variety

const ImageResultPage = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const [results, setResults] = useState([]);
    const [saveToDrive, setSaveToDrive] = useState(true);
    const [notes, setNotes] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');
    const [selectedImages, setSelectedImages] = useState([]);
    const [zoomImageSrc, setZoomImageSrc] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const patientId = route.params?.patientId;
    const [userId, setUserId] = useState(null);

    const shouldShowOverlay = (status) => status === 'Non-ICA' || status === 'No Lesion';

    useEffect(() => {
        const initialize = async () => {
            const storedUserId = await AsyncStorage.getItem('user_id');
            if (!storedUserId) {
                navigation.navigate('Login');
            } else {
                setUserId(storedUserId);
            }

            const data = await AsyncStorage.getItem('imageResults');
            const parsed = JSON.parse(data || '[]');
            setResults(parsed);
            const allOriginals = parsed.map((r) => r.original);
            setSelectedImages(allOriginals);

            if (!parsed.length) {
                navigation.navigate('UploadImage');
            }
        };

        initialize();
    }, [navigation]);

    const toggleImageSelection = (fileName) => {
        setSelectedImages((prev) =>
            prev.includes(fileName)
                ? prev.filter((f) => f !== fileName)
                : [...prev, fileName]
        );
    };

    const showAlert = (message, type = 'info') => {
        setAlertMessage(message);
        setAlertType(type);
    };

    const getBase64FromUrl = async (url) => {
        const res = await fetch(url);
        const blob = await res.blob();
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                const base64data = reader.result.split(',')[1];
                resolve(base64data);
            };
            reader.onerror = reject;
        });
    };

    const handleSave = async () => {
        if (isLoading) return;
        if (!saveToDrive || !selectedImages.length) {
            showAlert('Please select at least one image to save.');
            return;
        }

        setIsLoading(true);
        try {
            const filesPayload = [];
            for (const r of results) {
                if (!selectedImages.includes(r.original)) continue;
                const base64Content = await getBase64FromUrl(`${API_URL}/static/uploads/${r.original}`);
                filesPayload.push({
                    file_name: r.original,
                    file_content_base64: base64Content,
                });
            }

            await axios.post(
                `${API_URL}/api/patient/upload`,
                {
                    user_id: userId,
                    patient_id: patientId,
                    files: filesPayload,
                    notes: notes,
                    date: date,
                },
                {
                    headers: { 'Content-Type': 'application/json' },
                }
            );

            showAlert('✅ Session saved to Google Drive.', 'success');
            navigation.navigate('Home');
        } catch (err) {
            showAlert('❌ Failed to save session.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Image Results</Text>
                {results.map((r, idx) => (
                    <View key={idx} style={styles.resultContainer}>
                        <View style={styles.imageBox}>
                            <View style={styles.imageHeader}>
                                <Text style={styles.imageLabel}>Original Image</Text>
                                <TouchableOpacity onPress={() => toggleImageSelection(r.original)}>
                                    <Icon
                                        name={selectedImages.includes(r.original) ? 'checkbox-marked' : 'checkbox-blank-outline'}
                                        size={24}
                                        color="#a855f7"
                                    />
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity onPress={() => setZoomImageSrc(`${API_URL}/static/uploads/${r.original}`)}>
                                <Image
                                    source={{ uri: `${API_URL}/static/uploads/${r.original}` }}
                                    style={[styles.image, styles.originalImage]}
                                />
                                {shouldShowOverlay(r.status) && (
                                    <View style={styles.overlay}>
                                        <Text style={styles.overlayText}>{r.status}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>

                        {r.annotated && (
                            <View style={styles.imageBox}>
                                <Text style={styles.imageLabel}>Annotated Image</Text>
                                <TouchableOpacity onPress={() => setZoomImageSrc(`${API_URL}/static/uploads/${r.annotated}`)}>
                                    <Image
                                        source={{ uri: `${API_URL}/static/uploads/${r.annotated}` }}
                                        style={[styles.image, styles.annotatedImage]}
                                    />
                                </TouchableOpacity>
                            </View>
                        )}
                        {idx < results.length - 1 && <View style={styles.separator} />}
                    </View>
                ))}

                <View style={styles.formBox}>
                    <View style={styles.inputGroup}>
                        <Icon name="calendar" size={24} color="#a855f7" style={styles.icon} />
                        <Text style={styles.label}>Date:</Text>
                    </View>
                    <TextInput
                        style={styles.input}
                        value={date}
                        onChangeText={setDate}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#9ca3af"
                    />
                    <View style={styles.inputGroup}>
                        <Icon name="file-document-outline" size={24} color="#a855f7" style={styles.icon} />
                        <Text style={styles.label}>Notes (Optional):</Text>
                    </View>
                    <TextInput
                        placeholder="Enter notes if any..."
                        value={notes}
                        onChangeText={setNotes}
                        style={[styles.input, styles.textArea]}
                        multiline
                        placeholderTextColor="#9ca3af"
                    />
                    <TouchableOpacity style={styles.checkboxRow} onPress={() => setSaveToDrive(!saveToDrive)}>
                        <Icon
                            name={saveToDrive ? 'checkbox-marked' : 'checkbox-blank-outline'}
                            size={24}
                            color="#a855f7"
                        />
                        <Text style={styles.checkboxLabel}>Save selected images and notes to Google Drive</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={isLoading}
                        style={[styles.saveButton, isLoading && styles.disabled]}
                    >
                        {isLoading ? (
                            <>
                                <ActivityIndicator size="small" color="#fff" style={styles.buttonIcon} />
                                <Text style={styles.saveButtonText}>Saving...</Text>
                            </>
                        ) : (
                            <>
                                <Icon name="rocket-launch" size={24} color="#fff" style={styles.buttonIcon} />
                                <Text style={styles.saveButtonText}>Save & Finish</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            <AlertModal message={alertMessage} type={alertType} onClose={() => setAlertMessage('')} />

            {zoomImageSrc && (
                <ZoomImageViewer imageSrc={zoomImageSrc} onClose={() => setZoomImageSrc(null)} />
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#111827', // bg-gray-900
        padding: 16,
        minHeight: '100%',
    },
    content: {
        alignItems: 'center',
        paddingBottom: 40,
    },
    title: {
        fontSize: 30, // text-3xl
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 24, // mb-6
        textAlign: 'center',
    },
    resultContainer: {
        flexDirection: 'column',
        alignItems: 'center',
        gap: 24, // gap-6
        marginBottom: 24, // mb-6
        width: '100%',
    },
    imageBox: {
        alignItems: 'center',
        width: '100%',
        maxWidth: 320, // max-w-xs
    },
    imageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    imageLabel: {
        fontSize: 18, // text-lg
        fontWeight: '600', // font-semibold
        color: 'white',
        textAlign: 'center',
        marginBottom: 8,
    },
    image: {
        width: 330,
        height: 330, // Aspect ratio approximation
        borderRadius: 8, // rounded-lg
        borderWidth: 4,
    },
    originalImage: {
        borderColor: '#06b6d4', // border-cyan-500
    },
    annotatedImage: {
        borderColor: '#7e22ce', // border-purple-700
    },
    overlay: {
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 4, // Adjust to match image's effective border radius
    },
    overlayText: {
        color: '#ef4444', // text-red-500
        fontSize: 20,
        fontWeight: 'bold',
    },
    separator: {
        height: 6,
        width: '97%',
        backgroundColor: '#4b5563',
        marginVertical: 7,
        borderRadius: 4,
    },
    formBox: {
        width: '100%',
        maxWidth: 420, // max-w-xl approx
        backgroundColor: '#1f2937', // bg-gray-800
        padding: 24, // p-6
        borderRadius: 8, // rounded-lg
        marginBottom: 24,
        alignItems: 'stretch',
    },
    inputGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    icon: {
        marginRight: 8,
    },
    label: {
        fontSize: 16, // text-base
        fontWeight: '600',
        color: 'white',
    },
    input: {
        width: '100%',
        padding: 10,
        borderRadius: 6,
        backgroundColor: '#374151', // bg-gray-700
        color: 'white',
        marginBottom: 16,
    },
    textArea: {
        height: 128, // h-32
        textAlignVertical: 'top',
    },
    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    checkboxLabel: {
        color: 'white',
        fontSize: 14, // text-sm
        flexShrink: 1, // Allow text to wrap
    },
    saveButton: {
        width: '100%',
        backgroundColor: '#9333ea', // bg-purple-600
        paddingVertical: 12,
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    disabled: {
        backgroundColor: '#4b5563', // bg-gray-600
    },
    buttonIcon: {
        marginRight: 8,
    },
    saveButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 16,
    },
});

export default ImageResultPage;