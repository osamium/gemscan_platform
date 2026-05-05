import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';

import { API_URL } from '../config';
import ConfirmModal from '../components/ConfirmModal';
import AdminChangeUsernameModal from '../components/AdminChangeUsernameModal';
import AdminChangePasswordModal from '../components/AdminChangePasswordModal';

export default function SettingsPage() {
    const navigation = useNavigation();
    const [users, setUsers] = useState([]);
    const [adminId, setAdminId] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showUsernameModal, setShowUsernameModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [confirmAction, setConfirmAction] = useState(() => { });
    const [confirmMessage, setConfirmMessage] = useState('');
    const [checkingRole, setCheckingRole] = useState(true);

    const fetchUsers = async (adminId) => {
        try {
            const res = await axios.get(`${API_URL}/admin/users?admin_id=${adminId}`);
            setUsers(res.data);
        } catch {
            Alert.alert('Error', '❌ Failed to load users.');
        }
    };

    useEffect(() => {
        const checkRole = async () => {
            const id = await AsyncStorage.getItem('user_id');
            if (!id) return navigation.navigate('Login');
            setAdminId(id);

            try {
                const res = await axios.get(`${API_URL}/auth/check_role?user_id=${id}`);
                if (res.data.role !== 'admin') {
                    navigation.navigate('Home');
                } else {
                    await fetchUsers(id);
                }
            } catch {
                navigation.navigate('Home');
            } finally {
                setCheckingRole(false);
            }
        };
        checkRole();
    }, []);

    const handleRoleChange = async (targetUserId, newRole) => {
        try {
            await axios.post(`${API_URL}/admin/set_role`, {
                admin_id: adminId,
                user_id: targetUserId,
                role: newRole,
            });
            fetchUsers(adminId);
        } catch {
            Alert.alert('Error', '❌ Failed to change role.');
        }
    };

    const handleDeleteUser = async (targetUserId) => {
        try {
            await axios.delete(`${API_URL}/admin/delete_user`, {
                data: { admin_id: adminId, user_id: targetUserId },
            });
            fetchUsers(adminId);
        } catch {
            Alert.alert('Error', '❌ Failed to delete user.');
        }
    };

    const openConfirmDelete = (targetUser) => {
        if (targetUser.id === adminId) {
            Alert.alert('❌ Not allowed', 'You cannot delete your own account.');
            return;
        }
        setConfirmMessage(`Are you sure you want to delete user "${targetUser.email}" and all their patients?`);
        setConfirmAction(() => () => handleDeleteUser(targetUser.id));
        setShowConfirmModal(true);
    };

    if (checkingRole) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8b5cf6" />
                <Text style={styles.loadingText}>Checking permissions...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.screen}>
            <Text style={styles.title}>Settings - Admin Panel</Text>

            {users.map((user) => (
                <View key={user.id} style={styles.card}>
                    <Text style={styles.email}>{user.email}</Text>
                    <Text style={styles.text}>Username: {user.username}</Text>
                    <Text style={styles.text}>
                        Created: {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </Text>
                    <Text style={styles.text}>Role: {user.role}</Text>

                    <View style={styles.buttons}>
                        <TouchableOpacity
                            onPress={() => {
                                setSelectedUser(user);
                                setShowUsernameModal(true);
                            }}
                            style={styles.buttonPurple}
                        >
                            <Text style={styles.buttonText}>Edit Username</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => {
                                setSelectedUser(user);
                                setShowPasswordModal(true);
                            }}
                            style={styles.buttonYellow}
                        >
                            <Text style={styles.buttonText}>Change Password</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => openConfirmDelete(user)}
                            disabled={user.id === adminId}
                            style={user.id === adminId ? styles.buttonDisabled : styles.buttonRed}
                        >
                            <Text style={styles.buttonText}>Delete User</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => navigation.navigate('ManagePatients', { user_id: user.id })}
                            style={styles.buttonGray}
                        >
                            <Text style={styles.buttonText}>Manage Patients</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}

            {showUsernameModal && selectedUser && (
                <AdminChangeUsernameModal
                    adminId={adminId}
                    userId={selectedUser.id}
                    currentUsername={selectedUser.username}
                    onClose={() => {
                        setShowUsernameModal(false);
                        setTimeout(() => fetchUsers(adminId), 3000);
                    }}
                    onUpdate={(newUsername) => {
                        setUsers((prev) =>
                            prev.map((u) => (u.id === selectedUser.id ? { ...u, username: newUsername } : u))
                        );
                        setTimeout(() => fetchUsers(adminId), 3000);
                    }}
                />
            )}

            {showPasswordModal && selectedUser && (
                <AdminChangePasswordModal
                    adminId={adminId}
                    userId={selectedUser.id}
                    onClose={() => setShowPasswordModal(false)}
                />
            )}

            {showConfirmModal && (
                <ConfirmModal
                    title="Confirm Deletion"
                    message={confirmMessage}
                    onConfirm={() => {
                        confirmAction();
                        setShowConfirmModal(false);
                    }}
                    onCancel={() => setShowConfirmModal(false)}
                />
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#111827',
        padding: 16,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#111827',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: 'white',
        marginTop: 16,
        fontSize: 18,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        marginBottom: 20,
    },
    card: {
        backgroundColor: '#1f2937',
        padding: 16,
        borderRadius: 8,
        marginBottom: 16,
    },
    email: {
        color: '#8b5cf6',
        fontWeight: 'bold',
        marginBottom: 6,
        fontSize: 15,
    },
    text: {
        color: '#d1d5db',
        fontSize: 14,
        marginBottom: 2,
    },
    buttons: {
        marginTop: 10,
        flexDirection: 'column',
        gap: 6,
    },
    buttonPurple: {
        backgroundColor: '#8b5cf6',
        padding: 10,
        borderRadius: 6,
        alignItems: 'center',
    },
    buttonYellow: {
        backgroundColor: '#eab308',
        padding: 10,
        borderRadius: 6,
        alignItems: 'center',
    },
    buttonRed: {
        backgroundColor: '#dc2626',
        padding: 10,
        borderRadius: 6,
        alignItems: 'center',
    },
    buttonGray: {
        backgroundColor: '#4b5563',
        padding: 10,
        borderRadius: 6,
        alignItems: 'center',
    },
    buttonDisabled: {
        backgroundColor: '#6b7280',
        padding: 10,
        borderRadius: 6,
        alignItems: 'center',
        opacity: 0.5,
    },
    buttonText: {
        color: 'white',
        fontWeight: '600',
    },
});
