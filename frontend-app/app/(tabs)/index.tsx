import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl,
    TextInput,
    Alert,
    Platform,
    ScrollView,
    Modal,
    useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { bookAPI, transactionAPI, getBaseUrl } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import CustomAlert from '@/components/CustomAlert';

interface BookItem {
    _id: string;
    title: string;
    author: string;
    description: string;
    image: string;
    category: string;
    status: 'available' | 'borrowed';
}

const categories = [
    { key: 'all', label: 'ทั้งหมด', icon: '📚' },
    { key: 'Literature', label: 'วรรณกรรม', icon: '📖' },
    { key: 'Manga', label: 'มังงะ', icon: '🎨' },
    { key: 'Technology', label: 'เทคโนโลยี', icon: '💻' },
    { key: 'Computer', label: 'คอมพิวเตอร์', icon: '🖥️' },
    { key: 'Business', label: 'ธุรกิจ', icon: '💼' },
    { key: 'History', label: 'ประวัติศาสตร์', icon: '📜' },
];

// Theme Colors
const theme = {
    primary: '#F59E0B',
    primaryDark: '#D97706',
    primaryLight: '#FBBF24',
    accent: '#FCD34D',
    bgDark: '#1A1814',
    bgCard: '#2D2A24',
    bgCardHover: '#3D3A34',
    bgInput: '#252220',
    textPrimary: '#FFFBEB',
    textSecondary: '#D4C8B8',
    textMuted: '#9C8E7C',
    border: '#4A4640',
    success: '#10B981',
    danger: '#EF4444',
    gradient1: '#F59E0B',
    gradient2: '#D97706',
};

export default function BookScreen() {
    const [books, setBooks] = useState<BookItem[]>([]);
    const [filteredBooks, setFilteredBooks] = useState<BookItem[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [borrowModalVisible, setBorrowModalVisible] = useState(false);
    const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
    const [borrowDays, setBorrowDays] = useState(7);
    const { width } = useWindowDimensions();
    const { user } = useAuth();

    // Custom Alert State
    const [alert, setAlert] = useState<{
        visible: boolean;
        title: string;
        message: string;
        type: 'confirm' | 'success' | 'error' | 'info' | 'warning';
        onConfirm?: () => void;
    }>({
        visible: false,
        title: '',
        message: '',
        type: 'info',
    });

    const hideAlert = () => setAlert({ ...alert, visible: false });

    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        fetchBooks();
    }, [selectedCategory]);

    useEffect(() => {
        filterBooks();
    }, [books, searchQuery]);

    const fetchBooks = async () => {
        try {
            const params = selectedCategory !== 'all' ? { category: selectedCategory } : {};
            const response = await bookAPI.getAll(params);
            setBooks(response.data);
        } catch (error) {
            console.error('Error fetching books:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const filterBooks = () => {
        if (!searchQuery.trim()) {
            setFilteredBooks(books);
            return;
        }
        const query = searchQuery.toLowerCase();
        const filtered = books.filter(
            (item) =>
                item.title.toLowerCase().includes(query) ||
                item.author.toLowerCase().includes(query)
        );
        setFilteredBooks(filtered);
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchBooks();
    };

    const handleBorrowRequest = (item: BookItem) => {
        setSelectedBook(item);
        setBorrowModalVisible(true);
    };

    const confirmBorrow = async () => {
        if (!selectedBook) return;
        try {
            await transactionAPI.borrow(selectedBook._id, borrowDays);
            setBorrowModalVisible(false);
            setAlert({
                visible: true,
                title: 'สำเร็จ',
                message: `ยืมหนังสือ "${selectedBook.title}" เรียบร้อยแล้ว (${borrowDays} วัน)`,
                type: 'success',
                onConfirm: hideAlert,
            });
            fetchBooks();
        } catch (error: any) {
            const msg = error.response?.data?.message || 'เกิดข้อผิดพลาด';
            setAlert({
                visible: true,
                title: 'ไม่สามารถยืมได้',
                message: msg,
                type: 'error',
                onConfirm: hideAlert,
            });
        }
    };

    const handleDeleteBook = (item: BookItem) => {
        setAlert({
            visible: true,
            title: 'ยืนยันการลบ',
            message: `คุณต้องการลบหนังสือ "${item.title}" หรือไม่?`,
            type: 'confirm',
            onConfirm: () => deleteItem(item._id),
        });
    };

    const deleteItem = async (id: string) => {
        try {
            setAlert({ ...alert, visible: false }); // Close confirm
            await bookAPI.delete(id);
            setTimeout(() => {
                setAlert({
                    visible: true,
                    title: 'สำเร็จ',
                    message: 'ลบหนังสือเรียบร้อยแล้ว',
                    type: 'success',
                    onConfirm: hideAlert,
                });
                fetchBooks();
            }, 300);
        } catch (error: any) {
            const msg = error.response?.data?.message || 'ลบไม่สำเร็จ';
            setAlert({
                visible: true,
                title: 'ข้อผิดพลาด',
                message: msg,
                type: 'error',
                onConfirm: hideAlert,
            });
        }
    };

    const handleEditBook = (item: BookItem) => {
        router.push(`/menu-form?bookId=${item._id}` as any);
    };

    const handleAddBook = () => {
        router.push('/menu-form' as any);
    };

    const getNumColumns = () => {
        if (width > 1600) return 6;
        if (width > 1200) return 5;
        if (width > 900) return 4;
        if (width > 600) return 3;
        return 2;
    };

    const numColumns = getNumColumns();
    const gap = 16; // margin * 2
    const containerPadding = 24; // paddingHorizontal * 2
    const itemWidth = (width - containerPadding) / numColumns - gap - 1;

    const renderBookItem = ({ item }: { item: BookItem }) => (
        <TouchableOpacity
            style={[styles.bookCard, { width: itemWidth }]}
            activeOpacity={0.85}
        >
            <View style={styles.bookImageContainer}>
                {item.image ? (
                    <Image
                        source={{ uri: `${getBaseUrl()}${item.image}` }}
                        style={styles.bookImage}
                    />
                ) : (
                    <View style={styles.bookImagePlaceholder}>
                        <Text style={styles.placeholderEmoji}>📚</Text>
                    </View>
                )}
                {item.status === 'borrowed' && (
                    <View style={styles.unavailableOverlay}>
                        <View style={styles.unavailableBadge}>
                            <Text style={styles.unavailableText}>ถูกยืม</Text>
                        </View>
                    </View>
                )}
                <View style={styles.categoryTag}>
                    <Text style={styles.categoryTagText}>
                        {categories.find(c => c.key === item.category)?.icon || '📖'}
                    </Text>
                </View>
            </View>
            <View style={styles.bookInfo}>
                <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.bookAuthor} numberOfLines={1}>โดย {item.author}</Text>
                <View style={styles.bookFooter}>
                    {isAdmin ? (
                        <View style={styles.adminActionContainer}>
                            <TouchableOpacity
                                style={styles.editButton}
                                onPress={() => handleEditBook(item)}
                            >
                                <Text style={styles.actionEmoji}>✏️</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.deleteButton}
                                onPress={() => handleDeleteBook(item)}
                            >
                                <Text style={styles.actionEmoji}>🗑️</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={[
                                styles.borrowButton,
                                item.status === 'borrowed' && styles.borrowButtonDisabled
                            ]}
                            onPress={() => item.status === 'available' && handleBorrowRequest(item)}
                            disabled={item.status === 'borrowed'}
                        >
                            <Text style={styles.borrowButtonText}>
                                {item.status === 'available' ? 'ยืมเลย' : 'ไม่ว่าง'}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={styles.loadingText}>กำลังโหลดหนังสือ...</Text>
            </View>
        );
    }

    const renderHeader = () => (
        <View style={styles.headerComponent}>
            {/* Hero Section */}
            <View style={styles.heroSection}>
                <View style={styles.heroContent}>
                    <Text style={styles.heroEmoji}>📚</Text>
                    <View>
                        <Text style={styles.heroTitle}>NaraLibrary</Text>
                        <Text style={styles.heroSubtitle}>ห้องสมุดดิจิทัลของคุณ</Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
                    <Text style={styles.refreshEmoji}>{refreshing ? '⏳' : '🔄'}</Text>
                </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                    style={styles.searchInput}
                    placeholder="ค้นหาหนังสือ หรือ ผู้แต่ง..."
                    placeholderTextColor={theme.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity
                        style={styles.clearButton}
                        onPress={() => setSearchQuery('')}
                    >
                        <Text style={styles.clearButtonText}>✕</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Categories */}
            <ScrollView
                horizontal
                style={styles.categoryList}
                contentContainerStyle={styles.categoryListContent}
                showsHorizontalScrollIndicator={false}
            >
                {categories.map((item) => (
                    <TouchableOpacity
                        key={item.key}
                        style={[
                            styles.categoryButton,
                            selectedCategory === item.key && styles.categoryButtonActive,
                        ]}
                        onPress={() => setSelectedCategory(item.key)}
                    >
                        <Text style={styles.categoryIcon}>{item.icon}</Text>
                        <Text
                            style={[
                                styles.categoryText,
                                selectedCategory === item.key && styles.categoryTextActive,
                            ]}
                        >
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Admin Add Button */}
            {isAdmin && (
                <TouchableOpacity style={styles.addBookButton} onPress={handleAddBook}>
                    <Text style={styles.addBookIcon}>✨</Text>
                    <Text style={styles.addBookButtonText}>เพิ่มหนังสือใหม่</Text>
                </TouchableOpacity>
            )}

            {/* Results Header */}
            <View style={styles.resultsHeader}>
                <Text style={styles.resultsTitle}>
                    {selectedCategory === 'all'
                        ? '📖 หนังสือทั้งหมด'
                        : `${categories.find(c => c.key === selectedCategory)?.icon} ${categories.find(c => c.key === selectedCategory)?.label}`}
                </Text>
                <View style={styles.resultsBadge}>
                    <Text style={styles.resultsCount}>{filteredBooks.length} เล่ม</Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                key={`grid-${numColumns}`}
                data={filteredBooks}
                renderItem={renderBookItem}
                keyExtractor={(item) => item._id}
                numColumns={numColumns}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
                }
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>📭</Text>
                        <Text style={styles.emptyText}>ไม่พบหนังสือที่ค้นหา</Text>
                        <Text style={styles.emptySubtext}>ลองค้นหาด้วยคำอื่น หรือเลือกหมวดหมู่อื่น</Text>
                    </View>
                }
            />

            {/* Borrow Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={borrowModalVisible}
                onRequestClose={() => setBorrowModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalEmoji}>📖</Text>
                            <Text style={styles.modalTitle}>ยืมหนังสือ</Text>
                        </View>
                        <Text style={styles.modalBookTitle}>{selectedBook?.title}</Text>
                        <Text style={styles.modalLabel}>เลือกระยะเวลาการยืม</Text>

                        <View style={styles.durationGrid}>
                            {[1, 3, 7, 14, 30].map((days) => (
                                <TouchableOpacity
                                    key={days}
                                    style={[
                                        styles.durationItem,
                                        borrowDays === days && styles.durationItemActive
                                    ]}
                                    onPress={() => setBorrowDays(days)}
                                >
                                    <Text style={[
                                        styles.durationNumber,
                                        borrowDays === days && styles.durationNumberActive
                                    ]}>{days}</Text>
                                    <Text style={[
                                        styles.durationLabel,
                                        borrowDays === days && styles.durationLabelActive
                                    ]}>วัน</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={styles.cancelModalButton}
                                onPress={() => setBorrowModalVisible(false)}
                            >
                                <Text style={styles.cancelModalText}>ยกเลิก</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.confirmModalButton}
                                onPress={confirmBorrow}
                            >
                                <Text style={styles.confirmModalText}>ยืนยันการยืม</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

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
        marginTop: 16,
        fontSize: 16,
    },
    headerComponent: {
        paddingTop: Platform.OS === 'ios' ? 60 : 20,
    },
    // Hero Section
    heroSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    heroContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    heroEmoji: {
        fontSize: 48,
        marginRight: 16,
    },
    heroTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: theme.primary,
        letterSpacing: 1,
    },
    heroSubtitle: {
        fontSize: 14,
        color: theme.textSecondary,
        marginTop: 2,
    },
    refreshButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.border,
    },
    refreshEmoji: {
        fontSize: 20,
    },
    // Search
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.bgCard,
        marginHorizontal: 20,
        marginBottom: 20,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 2,
        borderColor: theme.border,
    },
    searchIcon: {
        fontSize: 18,
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        color: theme.textPrimary,
        fontSize: 16,
    },
    clearButton: {
        padding: 8,
    },
    clearButtonText: {
        color: theme.textMuted,
        fontSize: 16,
    },
    // Categories
    categoryList: {
        marginBottom: 20,
    },
    categoryListContent: {
        paddingHorizontal: 16,
    },
    categoryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 24,
        backgroundColor: theme.bgCard,
        marginRight: 10,
        borderWidth: 2,
        borderColor: theme.border,
    },
    categoryButtonActive: {
        backgroundColor: theme.primary,
        borderColor: theme.primaryLight,
    },
    categoryIcon: {
        fontSize: 16,
        marginRight: 6,
    },
    categoryText: {
        color: theme.textSecondary,
        fontSize: 14,
        fontWeight: '600',
    },
    categoryTextActive: {
        color: theme.bgDark,
    },
    // Add Book Button
    addBookButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.success,
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 16,
        borderRadius: 16,
    },
    addBookIcon: {
        fontSize: 20,
        marginRight: 8,
    },
    addBookButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // Results Header
    resultsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    resultsTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.textPrimary,
    },
    resultsBadge: {
        backgroundColor: theme.bgCard,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.primary,
    },
    resultsCount: {
        color: theme.primary,
        fontSize: 13,
        fontWeight: 'bold',
    },
    // Book List
    listContent: {
        paddingHorizontal: 12,
        paddingBottom: 100,
    },
    row: {
        justifyContent: 'flex-start',
    },
    // Book Card
    bookCard: {
        backgroundColor: theme.bgCard,
        borderRadius: 20,
        margin: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.border,
    },
    bookImageContainer: {
        width: '100%',
        aspectRatio: 0.7,
        backgroundColor: theme.bgInput,
        position: 'relative',
    },
    bookImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    bookImagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.bgInput,
    },
    placeholderEmoji: {
        fontSize: 48,
    },
    categoryTag: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: 8,
        padding: 6,
    },
    categoryTagText: {
        fontSize: 14,
    },
    unavailableOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.75)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    unavailableBadge: {
        backgroundColor: theme.danger,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        transform: [{ rotate: '-8deg' }],
    },
    unavailableText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    bookInfo: {
        padding: 14,
    },
    bookTitle: {
        color: theme.textPrimary,
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 4,
        lineHeight: 20,
    },
    bookAuthor: {
        color: theme.textMuted,
        fontSize: 12,
        marginBottom: 12,
    },
    bookFooter: {
        marginTop: 4,
    },
    borrowButton: {
        backgroundColor: theme.primary,
        paddingVertical: 10,
        borderRadius: 12,
        alignItems: 'center',
    },
    borrowButtonDisabled: {
        backgroundColor: theme.bgInput,
    },
    borrowButtonText: {
        color: theme.bgDark,
        fontSize: 14,
        fontWeight: 'bold',
    },
    adminActionContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    editButton: {
        flex: 1,
        backgroundColor: 'rgba(245, 158, 11, 0.2)',
        height: 40,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.primary,
    },
    deleteButton: {
        flex: 1,
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        height: 40,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.danger,
    },
    actionEmoji: {
        fontSize: 16,
    },
    // Empty State
    emptyContainer: {
        paddingTop: 60,
        alignItems: 'center',
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        color: theme.textPrimary,
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtext: {
        color: theme.textMuted,
        fontSize: 14,
    },
    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: theme.bgCard,
        borderRadius: 24,
        padding: 28,
        borderWidth: 2,
        borderColor: theme.border,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    modalEmoji: {
        fontSize: 32,
        marginRight: 12,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.textPrimary,
    },
    modalBookTitle: {
        fontSize: 16,
        color: theme.primary,
        textAlign: 'center',
        marginBottom: 24,
        fontWeight: '600',
    },
    modalLabel: {
        fontSize: 14,
        color: theme.textSecondary,
        textAlign: 'center',
        marginBottom: 16,
    },
    durationGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 28,
    },
    durationItem: {
        width: 60,
        height: 70,
        borderRadius: 16,
        backgroundColor: theme.bgInput,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.border,
    },
    durationItemActive: {
        backgroundColor: theme.primary,
        borderColor: theme.primaryLight,
    },
    durationNumber: {
        fontSize: 22,
        fontWeight: 'bold',
        color: theme.textPrimary,
    },
    durationNumberActive: {
        color: theme.bgDark,
    },
    durationLabel: {
        fontSize: 12,
        color: theme.textMuted,
    },
    durationLabelActive: {
        color: theme.bgDark,
    },
    modalFooter: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelModalButton: {
        flex: 1,
        padding: 16,
        borderRadius: 14,
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: theme.border,
        alignItems: 'center',
    },
    cancelModalText: {
        color: theme.textSecondary,
        fontSize: 16,
        fontWeight: 'bold',
    },
    confirmModalButton: {
        flex: 2,
        padding: 16,
        borderRadius: 14,
        backgroundColor: theme.primary,
        alignItems: 'center',
    },
    confirmModalText: {
        color: theme.bgDark,
        fontSize: 16,
        fontWeight: 'bold',
    },
});
