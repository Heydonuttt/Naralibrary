import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    Image,
    RefreshControl,
    TouchableOpacity,
    useWindowDimensions,
    Platform,
} from 'react-native';
import { transactionAPI, authAPI, getBaseUrl } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

// Theme Colors
const theme = {
    primary: '#F59E0B',
    primaryDark: '#D97706',
    primaryLight: '#FBBF24',
    accent: '#FCD34D',
    bgDark: '#1A1814',
    bgCard: '#2D2A24',
    bgInput: '#252220',
    textPrimary: '#FFFBEB',
    textSecondary: '#D4C8B8',
    textMuted: '#9C8E7C',
    border: '#4A4640',
    success: '#10B981',
    danger: '#EF4444',
    warning: '#F59E0B',
};

interface TransactionItem {
    _id: string;
    book: {
        _id: string;
        title: string;
        author: string;
        image: string;
    };
    borrowDate: string;
    dueDate: string;
    returnDate: string | null;
    status: 'borrowed' | 'returned';
}

interface UserItem {
    _id: string;
    username: string;
    email: string;
    role: 'user' | 'admin';
    profileImage?: string;
}

export default function OrdersScreen() {
    const [transactions, setTransactions] = useState<TransactionItem[]>([]);
    const [users, setUsers] = useState<UserItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useAuth();
    const { width } = useWindowDimensions();

    const isAdmin = user?.role === 'admin';

    // Calculate responsive grid layout
    const minCardWidth = 280; // Minimum card width for user cards
    const gap = 16;
    const containerPadding = 32; // listContent padding (16*2)
    const availableWidth = width - containerPadding;

    // Calculate how many columns can fit
    const calculatedColumns = Math.floor(availableWidth / (minCardWidth + gap));
    const numColumns = Math.max(1, Math.min(calculatedColumns, 4)); // Max 4 columns

    // Calculate actual item width
    const totalGaps = (numColumns - 1) * gap;
    const itemWidth = (availableWidth - totalGaps) / numColumns;

    useEffect(() => {
        fetchData();
    }, [isAdmin]);

    const fetchData = async () => {
        try {
            if (isAdmin) {
                const response = await authAPI.getAllUsers();
                setUsers(response.data);
            } else {
                const response = await transactionAPI.getHistory();
                setTransactions(response.data);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // User Transaction View
    const renderTransaction = ({ item }: { item: TransactionItem }) => {
        const isReturned = item.status === 'returned';

        return (
            <View style={[
                styles.transactionCard,
                isReturned && styles.returnedCard,
                { width: itemWidth, marginHorizontal: 8, marginBottom: 16 }
            ]}>
                <View style={styles.cardRow}>
                    <View style={styles.transactionImageContainer}>
                        {item.book?.image ? (
                            <Image
                                source={{ uri: `${getBaseUrl()}${item.book.image}` }}
                                style={styles.transactionImage}
                            />
                        ) : (
                            <View style={styles.transactionImagePlaceholder}>
                                <Text style={{ fontSize: 24 }}>📖</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.transactionInfo}>
                        <Text style={styles.transactionTitle} numberOfLines={2}>{item.book?.title}</Text>
                        <Text style={styles.transactionAuthor}>{item.book?.author}</Text>
                        <View style={[styles.statusPill, isReturned ? styles.returnedPill : styles.borrowedPill]}>
                            <Text style={[styles.statusPillText, isReturned && { color: theme.success }]}>
                                {isReturned ? '✅ คืนแล้ว' : '📚 กำลังยืม'}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.transactionDetails}>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailIcon}>📅</Text>
                        <Text style={styles.detailLabel}>วันที่ยืม:</Text>
                        <Text style={styles.detailValue}>{formatDate(item.borrowDate)}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailIcon}>⏰</Text>
                        <Text style={styles.detailLabel}>กำหนดคืน:</Text>
                        <Text style={styles.detailValue}>{formatDate(item.dueDate)}</Text>
                    </View>
                    {isReturned && (
                        <View style={styles.detailRow}>
                            <Text style={styles.detailIcon}>✓</Text>
                            <Text style={styles.detailLabel}>วันที่คืน:</Text>
                            <Text style={[styles.detailValue, { color: theme.success }]}>{formatDate(item.returnDate)}</Text>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    // Admin User View
    const renderUser = ({ item }: { item: UserItem }) => (
        <View style={[
            styles.userCard,
            { width: itemWidth, marginHorizontal: 8, marginBottom: 16 }
        ]}>
            <View style={styles.userAvatarContainer}>
                {item.profileImage ? (
                    <Image
                        source={{ uri: `${getBaseUrl()}${item.profileImage}` }}
                        style={styles.userAvatar}
                    />
                ) : (
                    <View style={styles.userAvatarPlaceholder}>
                        <Text style={styles.userAvatarText}>
                            {item.username.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                )}
                {item.role === 'admin' && (
                    <View style={styles.adminIndicator}>
                        <Text style={{ fontSize: 10 }}>👑</Text>
                    </View>
                )}
            </View>
            <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.username}</Text>
                <Text style={styles.userEmail}>{item.email}</Text>
            </View>
            <View style={[styles.roleBadge, item.role === 'admin' && styles.adminBadge]}>
                <Text style={[styles.roleText, item.role === 'admin' && styles.adminRoleText]}>
                    {item.role === 'admin' ? 'Admin' : 'User'}
                </Text>
            </View>
        </View>
    );

    // Stats for User
    const getStats = () => {
        const total = transactions.length;
        const returned = transactions.filter(t => t.status === 'returned').length;
        const borrowed = total - returned;
        return { total, returned, borrowed };
    };

    const stats = getStats();

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={styles.loadingText}>กำลังโหลด...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>
                        {isAdmin ? '👥 จัดการผู้ใช้' : '📋 ประวัติการยืม'}
                    </Text>
                    <Text style={styles.headerSubtitle}>
                        {isAdmin ? 'รายการสมาชิกทั้งหมด' : 'รายการยืม-คืนของคุณ'}
                    </Text>
                </View>
                <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
                    <Text style={{ fontSize: 18 }}>{refreshing ? '⏳' : '🔄'}</Text>
                </TouchableOpacity>
            </View>

            {/* Stats for User */}
            {!isAdmin && transactions.length > 0 && (
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{stats.total}</Text>
                        <Text style={styles.statLabel}>ทั้งหมด</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statNumber, { color: theme.warning }]}>{stats.borrowed}</Text>
                        <Text style={styles.statLabel}>กำลังยืม</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statNumber, { color: theme.success }]}>{stats.returned}</Text>
                        <Text style={styles.statLabel}>คืนแล้ว</Text>
                    </View>
                </View>
            )}

            {/* Admin User Count */}
            {isAdmin && users.length > 0 && (
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{users.length}</Text>
                        <Text style={styles.statLabel}>สมาชิกทั้งหมด</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statNumber, { color: theme.primary }]}>
                            {users.filter(u => u.role === 'admin').length}
                        </Text>
                        <Text style={styles.statLabel}>Admin</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statNumber, { color: theme.success }]}>
                            {users.filter(u => u.role === 'user').length}
                        </Text>
                        <Text style={styles.statLabel}>Users</Text>
                    </View>
                </View>
            )}

            <FlatList
                data={isAdmin ? users : transactions}
                renderItem={isAdmin ? renderUser : renderTransaction}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                numColumns={numColumns}
                columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
                key={`grid-${numColumns}`}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>{isAdmin ? '👥' : '📋'}</Text>
                        <Text style={styles.emptyTitle}>
                            {isAdmin ? 'ยังไม่มีผู้ใช้ในระบบ' : 'ยังไม่มีประวัติการยืม'}
                        </Text>
                        <Text style={styles.emptySubtitle}>
                            {isAdmin ? 'ผู้ใช้จะปรากฏเมื่อมีการสมัครสมาชิก' : 'เริ่มยืมหนังสือเล่มแรกเลย!'}
                        </Text>
                    </View>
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
    loadingText: {
        color: theme.textSecondary,
        marginTop: 12,
        fontSize: 15,
    },
    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 24,
        paddingBottom: 16,
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: '900',
        color: theme.primary,
    },
    headerSubtitle: {
        color: theme.textSecondary,
        fontSize: 14,
        marginTop: 4,
    },
    refreshButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.border,
    },
    // Stats
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: theme.bgCard,
        marginHorizontal: 20,
        marginBottom: 20,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: theme.border,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.textPrimary,
    },
    statLabel: {
        fontSize: 12,
        color: theme.textMuted,
        marginTop: 4,
    },
    statDivider: {
        width: 1,
        backgroundColor: theme.border,
        marginVertical: 4,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 100,
    },
    row: {
        justifyContent: 'flex-start',
        flexWrap: 'wrap',
    },
    // Transaction Card
    transactionCard: {
        backgroundColor: theme.bgCard,
        borderRadius: 18,
        padding: 16,
        margin: 8,
        borderWidth: 1,
        borderColor: theme.border,
    },
    returnedCard: {
        opacity: 0.85,
    },
    cardRow: {
        flexDirection: 'row',
        marginBottom: 14,
    },
    transactionImageContainer: {
        width: 60,
        height: 85,
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: theme.bgInput,
    },
    transactionImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    transactionImagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    transactionInfo: {
        flex: 1,
        marginLeft: 14,
        justifyContent: 'center',
    },
    transactionTitle: {
        color: theme.textPrimary,
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    transactionAuthor: {
        color: theme.textMuted,
        fontSize: 12,
        marginBottom: 10,
    },
    statusPill: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    borrowedPill: {
        backgroundColor: `${theme.warning}20`,
    },
    returnedPill: {
        backgroundColor: `${theme.success}20`,
    },
    statusPillText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: theme.warning,
    },
    transactionDetails: {
        backgroundColor: theme.bgInput,
        borderRadius: 12,
        padding: 12,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    detailIcon: {
        fontSize: 12,
        marginRight: 8,
    },
    detailLabel: {
        color: theme.textMuted,
        fontSize: 12,
        minWidth: 70,
    },
    detailValue: {
        color: theme.textPrimary,
        fontSize: 12,
        fontWeight: '600',
    },
    // User Card
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.bgCard,
        borderRadius: 16,
        padding: 16,
        margin: 8,
        borderWidth: 1,
        borderColor: theme.border,
    },
    userAvatarContainer: {
        position: 'relative',
    },
    userAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: theme.primary,
    },
    userAvatarPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: theme.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    userAvatarText: {
        color: theme.bgDark,
        fontSize: 20,
        fontWeight: 'bold',
    },
    adminIndicator: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.primary,
    },
    userInfo: {
        flex: 1,
        marginLeft: 14,
    },
    userName: {
        color: theme.textPrimary,
        fontSize: 16,
        fontWeight: 'bold',
    },
    userEmail: {
        color: theme.textMuted,
        fontSize: 12,
        marginTop: 2,
    },
    roleBadge: {
        backgroundColor: theme.bgInput,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    adminBadge: {
        backgroundColor: theme.primary,
    },
    roleText: {
        color: theme.textSecondary,
        fontSize: 12,
        fontWeight: 'bold',
    },
    adminRoleText: {
        color: theme.bgDark,
    },
    // Empty State
    emptyContainer: {
        alignItems: 'center',
        paddingTop: 60,
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyTitle: {
        color: theme.textPrimary,
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtitle: {
        color: theme.textMuted,
        fontSize: 14,
    },
});
