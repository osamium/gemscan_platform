import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import api, { saveToken } from '../../utils/api';
import AlertModal from '../components/AlertModal';

const SignupPage = ({ navigation }) => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [alertMsg, setAlertMsg] = useState('');

    const handleSignup = async () => {
        if (!firstName || !lastName || !username || !email || !password) {
            setAlertMsg('❌ Please fill all fields.');
            return;
        }

        setLoading(true);
        try {
            const res = await api().post('/auth/signup_credentials', {
                first_name: firstName,
                last_name: lastName,
                username,
                email,
                password,
            });

            const { access_token } = res.data;
            await saveToken(access_token); // Save token securely
            setAlertMsg('✅ Signup successful!');

            // Navigate to Home page
            setTimeout(() => navigation.replace('Home'), 1000);
        } catch (err) {
            setAlertMsg(err.response?.data?.error || '❌ Signup failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Signup</Text>

            <TextInput style={styles.input} placeholder="First Name" placeholderTextColor="#9CA3AF" value={firstName} onChangeText={setFirstName} />
            <TextInput style={styles.input} placeholder="Last Name" placeholderTextColor="#9CA3AF" value={lastName} onChangeText={setLastName} />
            <TextInput style={styles.input} placeholder="Username" placeholderTextColor="#9CA3AF" value={username} onChangeText={setUsername} autoCapitalize="none" />
            <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#9CA3AF" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#9CA3AF" value={password} onChangeText={setPassword} secureTextEntry />

            <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Signup</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.linkText}>Already have an account? Login</Text>
            </TouchableOpacity>

            <AlertModal message={alertMsg} onClose={() => setAlertMsg('')} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1f2937', padding: 24, justifyContent: 'center' },
    title: { fontSize: 32, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 32 },
    input: { backgroundColor: '#374151', color: 'white', padding: 12, borderRadius: 6, marginBottom: 16 },
    button: { backgroundColor: '#16A34A', padding: 12, borderRadius: 6, alignItems: 'center', marginBottom: 16 },
    buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    linkText: { color: '#6EE7B7', textAlign: 'center', marginTop: 8 },
});

export default SignupPage;
