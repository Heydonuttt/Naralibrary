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
    Dimensions,
    Platform,
    Alert,
} from 'react-native';
import { transactionAPI, getBaseUrl } from '@/services/api';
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
    user: {
        _id: string;
        username: string;
        email: string;
    };
    borrowDate: string;
    dueDate: string;
    status: 'borrowed' | 'returned';
}

export default function AdminDashboard() {
    const [transactions, setTransactions] = useState<TransactionItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useAuth();
    const { width } = Dimensions.get('window');

    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        if (isAdmin) {
            fetchDashboard();
        } else {
            router.replace('/(tabs)');
        }
    }, [isAdmin]);

    const fetchDashboard = async () => {
        try {
            const response = await transactionAPI.getDashboard();
            setTransactions(response.data);
        } catch (error) {
            console.error('Error fetching dashboard:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const handleAdminReturn = async (item: TransactionItem) => {
        const confirmMsg = `ยืนยันว่าหนังสือ "${item.book?.title}" ถูกคืนแล้วใช่หรือไม่?`;

        if (Platform.OS === 'web') {
            if (window.confirm(confirmMsg)) {
                await processAdminReturn(item._id);
            }
        } else {
            Alert.alert('ยืนยันระบบ', confirmMsg, [
                { text: 'ยกเลิก', style: 'cancel' },
                { text: 'ยืนยันคืนแล้ว', onPress: () => processAdminReturn(item._id) }
            ]);
        }
    };

    const processAdminReturn = async (id: string) => {
        try {
            await transactionAPI.returnBook(id);
            if (Platform.OS === 'web') window.alert('บันทึกการคืนเรียบร้อย ✅');
            fetchDashboard();
        } catch (error: any) {
            const msg = error.response?.data?.message || 'ไม่สามารถบันทึกได้';
            if (Platform.OS === 'web') window.alert(msg);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchDashboard();
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getDaysRemaining = (dueDate: string) => {
        const due = new Date(dueDate);
        const now = new Date();
        return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    };

    const isOverdue = (dueDate: string) => {
        return getDaysRemaining(dueDate) < 0;
    };

    // Stats
    const totalBorrowed = transactions.length;
    const overdueCount = transactions.filter(t => isOverdue(t.dueDate)).length;
    const dueSoonCount = transactions.filter(t => {
        const days = getDaysRemaining(t.dueDate);
        return days >= 0 && days <= 3;
    }).length;

    const renderItem = ({ item }: { item: TransactionItem }) => {
        const overdue = isOverdue(item.dueDate);
        const daysRemaining = getDaysRemaining(item.dueDate);

        return (
            <View style={[styles.card, overdue && styles.cardOverdue]}>
                {/* Book Info */}
                <View style={styles.bookSection}>
                    <View style={styles.imageContainer}>
                        {item.book?.image ? (
                            <Image
                                source={{ uri: `${getBaseUrl()}${item.book.image}` }}
                                style={styles.image}
                            />
                        ) : (
                            <View style={styles.placeholder}>
                                <Text style={styles.emoji}>📘</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.bookInfo}>
                        <Text style={styles.title} numberOfLines={1}>{item.book?.title || 'หนังสือ'}</Text>
                        <Text style={styles.author}>{item.book?.author || '-'}</Text>
                        <View style={[styles.statusBadge, overdue ? styles.overdueBadge : styles.borrowingBadge]}>
                            <Text style={styles.statusText}>
                                {overdue ? `เกิน ${Math.abs(daysRemaining)} วัน` : `เหลือ ${daysRemaining} วัน`}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* User Info */}
                <View style={styles.userSection}>
                    <View style={styles.userHeader}>
                        <Text style={styles.sectionIcon}>👤</Text>
                        <Text style={styles.username}>{item.user?.username}</Text>
                    </View>
                    <Text style={styles.userEmail}>{item.user?.email}</Text>
                </View>

                {/* Dates */}
                <View style={styles.dateSection}>
                    <View style={styles.dateRow}>
                        <Text style={styles.dateLabel}>📅 วันที่ยืม:</Text>
                        <Text style={styles.dateValue}>{formatDate(item.borrowDate)}</Text>
                    </View>
                    <View style={styles.dateRow}>
                        <Text style={styles.dateLabel}>⏰ กำหนดคืน:</Text>
                        <Text style={[styles.dateValue, overdue && styles.overdueValue]}>
                            {formatDate(item.dueDate)}
                        </Text>
                    </View>
                </View>

                {/* Action Button */}
                <TouchableOpacity
                    style={styles.confirmReturnButton}
                    onPress={() => handleAdminReturn(item)}
                >
                    <Text style={styles.confirmReturnText}>📥 ยืนยันว่ารับคืนแล้ว</Text>
                </TouchableOpacity>
            </View>
        );
    };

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

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>📊 Dashboard</Text>
                    <Text style={styles.headerSubtitle}>ติดตามการยืม-คืนทั้งหมด</Text>
                </View>
            </View>

            {/* Stats */}
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{totalBorrowed}</Text>
                    <Text style={styles.statLabel}>กำลังยืม</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: theme.warning }]}>{dueSoonCount}</Text>
                    <Text style={styles.statLabel}>ใกล้ครบกำหนด</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: theme.danger }]}>{overdueCount}</Text>
                    <Text style={styles.statLabel}>เกินกำหนด</Text>
                </View>
            </View>

            <FlatList
                data={transactions}
                renderItem={renderItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                numColumns={width > 900 ? 2 : 1}
                key={width > 900 ? 'multi' : 'single'}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>🍃</Text>
                        <Text style={styles.emptyText}>ไม่มีหนังสือที่ถูกยืมในขณะนี้</Text>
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
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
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
        padding: 20,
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
        fontSize: 11,
        color: theme.textMuted,
        marginTop: 4,
    },
    statDivider: {
        width: 1,
        backgroundColor: theme.border,
    },
    listContent: {
        padding: 12,
        paddingBottom: 40,
    },
    card: {
        flex: 1,
        backgroundColor: theme.bgCard,
        borderRadius: 20,
        padding: 18,
        margin: 8,
        borderWidth: 1,
        borderColor: theme.border,
    },
    cardOverdue: {
        borderColor: theme.danger,
        backgroundColor: '#2D2220',
    },
    bookSection: {
        flexDirection: 'row',
        marginBottom: 14,
    },
    imageContainer: {
        width: 55,
        height: 80,
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: theme.bgInput,
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emoji: {
        fontSize: 22,
    },
    bookInfo: {
        flex: 1,
        marginLeft: 14,
        justifyContent: 'center',
    },
    title: {
        color: theme.textPrimary,
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    author: {
        color: theme.textMuted,
        fontSize: 12,
        marginBottom: 8,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    borrowingBadge: {
        backgroundColor: `${theme.warning}20`,
    },
    overdueBadge: {
        backgroundColor: `${theme.danger}30`,
    },
    statusText: {
        color: theme.warning,
        fontSize: 11,
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: theme.border,
        marginBottom: 14,
    },
    userSection: {
        marginBottom: 14,
    },
    userHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    sectionIcon: {
        fontSize: 14,
        marginRight: 8,
    },
    username: {
        color: theme.textPrimary,
        fontSize: 14,
        fontWeight: 'bold',
    },
    userEmail: {
        color: theme.textMuted,
        fontSize: 12,
        marginLeft: 22,
    },
    dateSection: {
        backgroundColor: theme.bgInput,
        borderRadius: 12,
        padding: 12,
        marginBottom: 14,
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    dateLabel: {
        color: theme.textMuted,
        fontSize: 12,
    },
    dateValue: {
        color: theme.textPrimary,
        fontSize: 12,
        fontWeight: '600',
    },
    overdueValue: {
        color: theme.danger,
    },
    emptyContainer: {
        paddingTop: 80,
        alignItems: 'center',
    },
    emptyEmoji: {
        fontSize: 60,
        marginBottom: 16,
    },
    emptyText: {
        color: theme.textMuted,
        fontSize: 16,
    },
    confirmReturnButton: {
        backgroundColor: theme.success,
        padding: 14,
        borderRadius: 14,
        alignItems: 'center',
    },
    confirmReturnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
