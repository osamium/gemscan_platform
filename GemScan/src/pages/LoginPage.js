import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import api, { saveToken } from '../../utils/api';
import AlertModal from '../components/AlertModal';

const LoginPage = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [alertMsg, setAlertMsg] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            setAlertMsg('❌ Please enter email and password.');
            return;
        }

        setLoading(true);
        try {
            const res = await api().post('/auth/login_credentials', { username, password });
            const { access_token } = res.data;

            await saveToken(access_token); // Save token securely
            setAlertMsg('✅ Login successful!');

            // Navigate to Home page
            setTimeout(() => navigation.replace('Home'), 1000);
        } catch (err) {
            setAlertMsg(err.response?.data?.error || '❌ Login failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Login</Text>

            <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
            />

            <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.linkText}>Don't have an account? Signup</Text>
            </TouchableOpacity>

            <AlertModal message={alertMsg} onClose={() => setAlertMsg('')} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1f2937', padding: 24, justifyContent: 'center' },
    title: { fontSize: 32, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 32 },
    input: { backgroundColor: '#374151', color: 'white', padding: 12, borderRadius: 6, marginBottom: 16 },
    button: { backgroundColor: '#2563EB', padding: 12, borderRadius: 6, alignItems: 'center', marginBottom: 16 },
    buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    linkText: { color: '#93C5FD', textAlign: 'center', marginTop: 8 },
});

export default LoginPage;
