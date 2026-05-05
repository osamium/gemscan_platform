import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function GoogleCallback({ navigation }) {
    const [status, setStatus] = useState('Waiting for Google callback...');

    useEffect(() => {
        const handleRedirect = async () => {
            try {
                const url = await Linking.getInitialURL();
                if (!url) {
                    setStatus('No redirect URL found.');
                    return;
                }

                const query = url.split('?')[1];
                const params = new URLSearchParams(query);
                const userId = params.get('user_id');
                const profilePic = params.get('profile_pic');

                if (userId) {
                    await AsyncStorage.setItem('user_id', userId);
                    if (profilePic) {
                        await AsyncStorage.setItem('profile_pic', profilePic);
                    }
                    setStatus('✅ Logged in! Redirecting...');
                    setTimeout(() => navigation.replace('Home'), 1000);
                } else {
                    setStatus('❌ Login failed. Redirecting to login...');
                    setTimeout(() => navigation.replace('Login'), 2000);
                }
            } catch (error) {
                setStatus('❌ Error processing redirect.');
            }
        };

        handleRedirect();
    }, []);

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#9333ea" />
            <Text style={styles.status}>{status}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1f2937',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    status: {
        color: '#fff',
        marginTop: 24,
        textAlign: 'center',
        fontSize: 16,
    },
});
