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
    Alert,
    Platform,
    useWindowDimensions,
} from 'react-native';
import { transactionAPI, getBaseUrl } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';
import CustomAlert from '@/components/CustomAlert';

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

interface BorrowedBook {
    _id: string;
    book: {
        _id: string;
        title: string;
        author: string;
        image: string;
    };
    borrowDate: string;
    dueDate: string;
    status: 'borrowed' | 'returned';
}

interface DashboardItem {
    _id: string;
    book: { _id: string; title: string; author: string; image: string };
    user: { _id: string; username: string; email: string };
    borrowDate: string;
    dueDate: string;
    status: 'borrowed' | 'returned';
}

export default function CartScreen() {
    const [borrowedBooks, setBorrowedBooks] = useState<BorrowedBook[]>([]);
    const [dashboardData, setDashboardData] = useState<DashboardItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useAuth();
    const { width } = useWindowDimensions();

    // Calculate responsive grid layout
    const minCardWidth = 280; // Minimum card width
    const gap = 8; // Gap between cards
    const containerPadding = 8; // listContent padding
    const availableWidth = width - (containerPadding * 2);

    // Calculate how many columns can fit
    const calculatedColumns = Math.floor(availableWidth / minCardWidth);
    const numColumns = Math.max(1, Math.min(calculatedColumns, 4)); // Max 4 columns

    // Calculate actual item width (accounting for gaps)
    const totalGaps = numColumns > 1 ? (numColumns - 1) * gap : 0;
    const itemWidth = (availableWidth - totalGaps) / numColumns;

    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        fetchData();
    }, [isAdmin]);

    const fetchData = async () => {
        try {
            if (isAdmin) {
                const response = await transactionAPI.getDashboard();
                setDashboardData(response.data);
            } else {
                const response = await transactionAPI.getHistory();
                const books = response.data.filter((item: BorrowedBook) => item.status === 'borrowed');
                setBorrowedBooks(books);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const [alert, setAlert] = useState<{
        visible: boolean;
        title: string;
        message: string;
        type: 'confirm' | 'success' | 'error' | 'info';
        onConfirm?: () => void;
    }>({
        visible: false,
        title: '',
        message: '',
        type: 'info',
    });

    const hideAlert = () => setAlert({ ...alert, visible: false });

    const handleReturnBook = (item: BorrowedBook | DashboardItem) => {
        const title = item.book?.title || 'หนังสือ';
        setAlert({
            visible: true,
            title: 'ยืนยันการคืน',
            message: `คุณต้องการคืนหนังสือ "${title}" หรือไม่?`,
            type: 'confirm',
            onConfirm: () => processReturn(item._id),
        });
    };

    const processReturn = async (id: string) => {
        try {
            await transactionAPI.returnBook(id);
            // Close confirm alert first
            setAlert({ ...alert, visible: false });

            // Show success alert after small delay or immediately
            setTimeout(() => {
                setAlert({
                    visible: true,
                    title: 'สำเร็จ',
                    message: 'คืนหนังสือเรียบร้อยแล้ว ✅',
                    type: 'success',
                    onConfirm: hideAlert,
                });
                fetchData();
            }, 300);
        } catch (error: any) {
            const msg = error.response?.data?.message || 'ไม่สามารถคืนหนังสือได้';
            setAlert({
                visible: true,
                title: 'ข้อผิดพลาด',
                message: msg,
                type: 'error',
                onConfirm: hideAlert,
            });
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getDaysRemaining = (dueDate: string) => {
        const due = new Date(dueDate);
        const now = new Date();
        const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return diff;
    };

    const getStatusColor = (daysRemaining: number) => {
        if (daysRemaining < 0) return theme.danger;
        if (daysRemaining <= 3) return theme.warning;
        return theme.success;
    };

    // User View
    const renderBorrowedBook = ({ item }: { item: BorrowedBook }) => {
        const daysRemaining = getDaysRemaining(item.dueDate);
        const statusColor = getStatusColor(daysRemaining);

        return (
            <View style={[
                styles.bookCard,
                { width: itemWidth - gap, marginRight: gap, marginBottom: gap }
            ]}>
                <View style={styles.cardHeader}>
                    <View style={styles.imageContainer}>
                        {item.book?.image ? (
                            <Image
                                source={{ uri: `${getBaseUrl()}${item.book.image}` }}
                                style={styles.bookImage}
                            />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <Text style={styles.placeholderEmoji}>📖</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.bookInfo}>
                        <Text style={styles.bookTitle} numberOfLines={2}>{item.book?.title}</Text>
                        <Text style={styles.bookAuthor}>{item.book?.author}</Text>
                        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20`, borderColor: statusColor }]}>
                            <Text style={[styles.statusText, { color: statusColor }]}>
                                {daysRemaining < 0 ? `เกิน ${Math.abs(daysRemaining)} วัน` : daysRemaining === 0 ? 'ครบกำหนดวันนี้' : `เหลือ ${daysRemaining} วัน`}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.dateRow}>
                    <View style={styles.dateItem}>
                        <Text style={styles.dateIcon}>📅</Text>
                        <View>
                            <Text style={styles.dateLabel}>วันที่ยืม</Text>
                            <Text style={styles.dateValue}>{formatDate(item.borrowDate)}</Text>
                        </View>
                    </View>
                    <View style={styles.dateItem}>
                        <Text style={styles.dateIcon}>⏰</Text>
                        <View>
                            <Text style={styles.dateLabel}>กำหนดคืน</Text>
                            <Text style={[styles.dateValue, daysRemaining < 0 && { color: theme.danger }]}>
                                {formatDate(item.dueDate)}
                            </Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.returnButton}
                    onPress={() => handleReturnBook(item)}
                >
                    <Text style={styles.returnButtonIcon}>📤</Text>
                    <Text style={styles.returnButtonText}>คืนหนังสือ</Text>
                </TouchableOpacity>
            </View>
        );
    };

    // Admin View
    const renderDashboardItem = ({ item }: { item: DashboardItem }) => {
        const daysRemaining = getDaysRemaining(item.dueDate);
        const isOverdue = daysRemaining < 0;

        return (
            <View style={[
                styles.dashboardCard,
                { width: itemWidth - gap, marginRight: gap, marginBottom: gap },
                isOverdue && styles.overdueCard
            ]}>
                <View style={styles.dashboardHeader}>
                    <View style={styles.dashboardImageContainer}>
                        {item.book?.image ? (
                            <Image source={{ uri: `${getBaseUrl()}${item.book.image}` }} style={styles.dashboardImage} />
                        ) : (
                            <View style={styles.dashboardImagePlaceholder}>
                                <Text style={{ fontSize: 20 }}>📚</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.dashboardBookInfo}>
                        <Text style={styles.dashboardTitle} numberOfLines={1}>{item.book?.title}</Text>
                        <Text style={styles.dashboardAuthor}>{item.book?.author}</Text>
                    </View>
                    {isOverdue && (
                        <View style={styles.overdueBadge}>
                            <Text style={styles.overdueText}>เกินกำหนด</Text>
                        </View>
                    )}
                </View>

                <View style={styles.userRow}>
                    <Text style={styles.userIcon}>👤</Text>
                    <View>
                        <Text style={styles.userName}>{item.user?.username}</Text>
                        <Text style={styles.userEmail}>{item.user?.email}</Text>
                    </View>
                </View>

                <View style={styles.dashboardDates}>
                    <Text style={styles.dashboardDateText}>📅 ยืม: {formatDate(item.borrowDate)}</Text>
                    <Text style={[styles.dashboardDateText, isOverdue && { color: theme.danger }]}>
                        ⏰ กำหนด: {formatDate(item.dueDate)}
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.confirmReturnButton}
                    onPress={() => handleReturnBook(item)}
                >
                    <Text style={styles.confirmReturnText}>✅ ยืนยันรับคืนแล้ว</Text>
                </TouchableOpacity>
            </View>
        );
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={styles.loadingText}>กำลังโหลด...</Text>
            </View>
        );
    }

    const data = isAdmin ? dashboardData : borrowedBooks;

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>
                        {isAdmin ? '📊 Dashboard' : '📚 หนังสือที่ยืม'}
                    </Text>
                    <Text style={styles.headerSubtitle}>
                        {isAdmin ? 'ติดตามการยืม-คืนทั้งหมด' : 'รายการหนังสือที่คุณกำลังยืม'}
                    </Text>
                </View>
                <View style={styles.countBadge}>
                    <Text style={styles.countText}>{data.length} รายการ</Text>
                </View>
            </View>

            <FlatList
                data={data as any}
                renderItem={isAdmin ? renderDashboardItem : renderBorrowedBook as any}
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
                        <Text style={styles.emptyEmoji}>{isAdmin ? '🍃' : '📭'}</Text>
                        <Text style={styles.emptyTitle}>
                            {isAdmin ? 'ไม่มีหนังสือที่ถูกยืมในขณะนี้' : 'ยังไม่มีหนังสือที่ยืม'}
                        </Text>
                        <Text style={styles.emptySubtitle}>
                            {isAdmin ? 'รายการจะปรากฏเมื่อมีผู้ใช้ยืมหนังสือ' : 'ไปที่หน้าหลักเพื่อยืมหนังสือเลย!'}
                        </Text>
                        {!isAdmin && (
                            <TouchableOpacity style={styles.browseButton} onPress={() => router.push('/(tabs)')}>
                                <Text style={styles.browseButtonText}>🔍 เลือกหนังสือ</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                }
            />

            <CustomAlert
                visible={alert.visible}
                title={alert.title}
                message={alert.message}
                type={alert.type}
                onConfirm={alert.onConfirm}
                onCancel={alert.type === 'confirm' ? hideAlert : undefined}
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
        paddingBottom: 20,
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
    countBadge: {
        backgroundColor: theme.bgCard,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.primary,
    },
    countText: {
        color: theme.primary,
        fontSize: 13,
        fontWeight: 'bold',
    },
    listContent: {
        paddingHorizontal: 8,
        paddingBottom: 100,
    },
    row: {
        justifyContent: 'flex-start',
    },
    // User Book Card
    bookCard: {
        backgroundColor: theme.bgCard,
        borderRadius: 20,
        padding: 18,
        borderWidth: 1,
        borderColor: theme.border,
    },
    // ...
    // Admin Dashboard
    dashboardCard: {
        backgroundColor: theme.bgCard,
        borderRadius: 18,
        padding: 16,
        margin: 8,
        borderWidth: 1,
        borderColor: theme.border,
    },
    cardHeader: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    imageContainer: {
        width: 70,
        height: 100,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: theme.bgInput,
    },
    bookImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderEmoji: {
        fontSize: 28,
    },
    bookInfo: {
        flex: 1,
        marginLeft: 16,
        justifyContent: 'center',
    },
    bookTitle: {
        color: theme.textPrimary,
        fontSize: 17,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    bookAuthor: {
        color: theme.textMuted,
        fontSize: 13,
        marginBottom: 8,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: theme.bgInput,
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
    },
    dateItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateIcon: {
        fontSize: 16,
        marginRight: 10,
    },
    dateLabel: {
        color: theme.textMuted,
        fontSize: 11,
    },
    dateValue: {
        color: theme.textPrimary,
        fontSize: 13,
        fontWeight: '600',
    },
    returnButton: {
        backgroundColor: theme.primary,
        borderRadius: 14,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    returnButtonIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    returnButtonText: {
        color: theme.bgDark,
        fontSize: 15,
        fontWeight: 'bold',
    },

    overdueCard: {
        borderColor: theme.danger,
        backgroundColor: '#2D2220',
    },
    dashboardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    dashboardImageContainer: {
        width: 50,
        height: 70,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: theme.bgInput,
    },
    dashboardImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    dashboardImagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dashboardBookInfo: {
        flex: 1,
        marginLeft: 12,
    },
    dashboardTitle: {
        color: theme.textPrimary,
        fontSize: 15,
        fontWeight: 'bold',
    },
    dashboardAuthor: {
        color: theme.textMuted,
        fontSize: 12,
        marginTop: 2,
    },
    overdueBadge: {
        backgroundColor: theme.danger,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    overdueText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
        marginBottom: 12,
    },
    userIcon: {
        fontSize: 16,
        marginRight: 10,
    },
    userName: {
        color: theme.textPrimary,
        fontSize: 14,
        fontWeight: '600',
    },
    userEmail: {
        color: theme.textMuted,
        fontSize: 11,
    },
    dashboardDates: {
        marginBottom: 14,
    },
    dashboardDateText: {
        color: theme.textSecondary,
        fontSize: 12,
        marginBottom: 4,
    },
    confirmReturnButton: {
        backgroundColor: theme.success,
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
    },
    confirmReturnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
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
        textAlign: 'center',
        marginBottom: 24,
    },
    browseButton: {
        backgroundColor: theme.primary,
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 14,
    },
    browseButtonText: {
        color: theme.bgDark,
        fontSize: 15,
        fontWeight: 'bold',
    },
});
