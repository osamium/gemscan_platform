// src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ProfileIcon from '../components/ProfileIcon';
import AlertModal from '../components/AlertModal';
import { getToken, api } from '../../utils/api';

export default function HomePage() {
    const navigation = useNavigation();
    const [profilePic, setProfilePic] = useState(null);
    const [alertMsg, setAlertMsg] = useState('');

    // Example: fetch profile pic if backend supports it
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = await getToken('access_token');
                if (!token) {
                    setAlertMsg('❌ No token found, please login again.');
                    return;
                }
                const res = await api().get('/auth/me'); // Assuming this returns user info
                setProfilePic(res.data.profile_pic || null);
            } catch {
                setAlertMsg('❌ Failed to load profile info.');
            }
        };
        fetchProfile();
    }, []);

    const handleProfileClick = () => {
        navigation.navigate('Settings'); // Or a dedicated Profile page
    };

    return (
        <View style={styles.screen}>
            <View style={styles.header}>
                <ProfileIcon onClick={handleProfileClick} profilePic={profilePic} />
            </View>

            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>Welcome to GemScan</Text>

                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => navigation.navigate('UploadImage')}
                    >
                        <Text style={styles.actionText}>Upload Image</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => navigation.navigate('History')}
                    >
                        <Text style={styles.actionText}>History</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <AlertModal message={alertMsg} onClose={() => setAlertMsg('')} />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#111827', paddingTop: 50 },
    header: { alignItems: 'flex-end', paddingRight: 20, marginBottom: 20 },
    container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    title: { fontSize: 28, color: '#fff', fontWeight: 'bold', marginBottom: 40, textAlign: 'center' },
    actions: { width: '100%', gap: 16, alignItems: 'center' },
    actionBtn: {
        width: '80%',
        backgroundColor: '#8b5cf6',
        paddingVertical: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    actionText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
