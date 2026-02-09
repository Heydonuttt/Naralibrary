import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    Image,
    RefreshControl,
    Platform,
    TouchableOpacity,
} from 'react-native';
import { authAPI, getBaseUrl } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';

// Theme Colors
const theme = {
    primary: '#F59E0B',
    primaryDark: '#D97706',
    primaryLight: '#FBBF24',
    bgDark: '#1A1814',
    bgCard: '#2D2A24',
    bgInput: '#252220',
    textPrimary: '#FFFBEB',
    textSecondary: '#D4C8B8',
    textMuted: '#9C8E7C',
    border: '#4A4640',
    success: '#10B981',
    danger: '#EF4444',
};

interface UserItem {
    _id: string;
    username: string;
    email: string;
    role: 'user' | 'admin';
    profileImage?: string;
    createdAt: string;
}

export default function UserManagementScreen() {
    const [users, setUsers] = useState<UserItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { user: currentUser } = useAuth();

    const isAdmin = currentUser?.role === 'admin';

    useEffect(() => {
        if (isAdmin) {
            fetchUsers();
        } else {
            router.replace('/(tabs)');
        }
    }, [isAdmin]);

    const fetchUsers = async () => {
        try {
            const response = await authAPI.getUsers();
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchUsers();
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const renderItem = ({ item }: { item: UserItem }) => (
        <View style={styles.card}>
            <View style={styles.avatarContainer}>
                {item.profileImage ? (
                    <Image
                        source={{ uri: `${getBaseUrl()}${item.profileImage}` }}
                        style={styles.avatar}
                    />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarEmoji}>👤</Text>
                    </View>
                )}
                {item.role === 'admin' && (
                    <View style={styles.crownBadge}>
                        <Text style={{ fontSize: 10 }}>👑</Text>
                    </View>
                )}
            </View>
            <View style={styles.info}>
                <View style={styles.nameRow}>
                    <Text style={styles.username}>{item.username}</Text>
                    <View style={[styles.roleBadge, item.role === 'admin' ? styles.adminBadge : styles.userBadge]}>
                        <Text style={[styles.roleText, item.role === 'admin' ? styles.adminText : styles.userText]}>
                            {item.role === 'admin' ? 'Admin' : 'User'}
                        </Text>
                    </View>
                </View>
                <Text style={styles.email}>{item.email}</Text>
                <Text style={styles.date}>เข้าร่วมเมื่อ: {formatDate(item.createdAt)}</Text>
            </View>
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <Text style={styles.backIcon}>←</Text>
                <Text style={styles.backText}>กลับ</Text>
            </TouchableOpacity>

            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>👥 สมาชิกทั้งหมด</Text>
                    <Text style={styles.headerSubtitle}>จัดการข้อมูลผู้ใช้งานในระบบ</Text>
                </View>
                <View style={styles.statsBadge}>
                    <Text style={styles.statsText}>{users.length} คน</Text>
                </View>
            </View>

            <FlatList
                data={users}
                renderItem={renderItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.bgDark,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: theme.bgDark,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginTop: Platform.OS === 'ios' ? 60 : 20,
    },
    backIcon: {
        fontSize: 24,
        color: theme.primary,
        marginRight: 8,
    },
    backText: {
        color: theme.primary,
        fontSize: 16,
        fontWeight: '600',
    },
    header: {
        padding: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: theme.primary,
    },
    headerSubtitle: {
        color: theme.textSecondary,
        fontSize: 14,
        marginTop: 4,
    },
    statsBadge: {
        backgroundColor: theme.bgCard,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.primary,
    },
    statsText: {
        color: theme.primary,
        fontWeight: 'bold',
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: theme.bgCard,
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.border,
    },
    avatarContainer: {
        marginRight: 16,
        position: 'relative',
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: theme.primary,
    },
    avatarPlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.bgInput,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.border,
    },
    avatarEmoji: {
        fontSize: 30,
    },
    crownBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.primary,
    },
    info: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    username: {
        color: theme.textPrimary,
        fontSize: 16,
        fontWeight: 'bold',
        marginRight: 10,
    },
    roleBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    adminBadge: {
        backgroundColor: theme.primary,
    },
    userBadge: {
        backgroundColor: theme.bgInput,
        borderWidth: 1,
        borderColor: theme.border,
    },
    roleText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    adminText: {
        color: theme.bgDark,
    },
    userText: {
        color: theme.textSecondary,
    },
    email: {
        color: theme.textMuted,
        fontSize: 13,
        marginBottom: 4,
    },
    date: {
        color: theme.textSecondary,
        fontSize: 11,
    },
});
