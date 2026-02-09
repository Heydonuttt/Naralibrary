import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    ActivityIndicator,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { bookAPI, getBaseUrl } from '@/services/api';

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

const categories = [
    { key: 'Literature', label: '📖 วรรณกรรม' },
    { key: 'Manga', label: '🎨 มังงะ' },
    { key: 'Technology', label: '💻 เทคโนโลยี' },
    { key: 'Computer', label: '🖥️ คอมพิวเตอร์' },
    { key: 'Business', label: '💼 ธุรกิจ' },
    { key: 'History', label: '📜 ประวัติศาสตร์' },
];

export default function BookFormScreen() {
    const { bookId } = useLocalSearchParams<{ bookId?: string }>();
    const isEditing = !!bookId;

    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Literature');
    const [status, setStatus] = useState<'available' | 'borrowed'>('available');
    const [bookImage, setBookImage] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedImage, setSelectedImage] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(isEditing);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing) {
            fetchBook();
        }
    }, [bookId]);

    const fetchBook = async () => {
        try {
            const response = await bookAPI.getById(bookId!);
            const book = response.data;
            setTitle(book.title);
            setAuthor(book.author);
            setDescription(book.description || '');
            setCategory(book.category);
            setStatus(book.status);
            if (book.image) {
                setBookImage(`${getBaseUrl()}${book.image}`);
            }
        } catch (error) {
            Alert.alert('ข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลหนังสือได้');
            router.back();
        } finally {
            setIsFetching(false);
        }
    };

    const handleWebFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                Alert.alert('แจ้งเตือน', 'กรุณาเลือกไฟล์รูปภาพเท่านั้น');
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                Alert.alert('แจ้งเตือน', 'ไฟล์ต้องมีขนาดไม่เกิน 5MB');
                return;
            }

            setSelectedFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setBookImage(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const pickImageMobile = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('แจ้งเตือน', 'ต้องอนุญาตให้เข้าถึงรูปภาพ');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 6],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setBookImage(result.assets[0].uri);
            setSelectedImage(result.assets[0]);
        }
    };

    const handleImagePress = () => {
        if (Platform.OS === 'web') {
            fileInputRef.current?.click();
        } else {
            pickImageMobile();
        }
    };

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกชื่อหนังสือ');
            return;
        }

        if (!author.trim()) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกชื่อผู้แต่ง');
            return;
        }

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('title', title.trim());
            formData.append('author', author.trim());
            formData.append('description', description.trim());
            formData.append('category', category);
            formData.append('status', status);

            if (Platform.OS === 'web' && selectedFile) {
                formData.append('image', selectedFile);
            } else if (selectedImage) {
                const filename = selectedImage.uri.split('/').pop();
                const match = /\.(\w+)$/.exec(filename || '');
                const type = match ? `image/${match[1]}` : 'image/jpeg';
                formData.append('image', {
                    uri: selectedImage.uri,
                    name: filename || 'book.jpg',
                    type,
                } as any);
            }

            if (isEditing) {
                await bookAPI.update(bookId!, formData);
                Alert.alert('สำเร็จ', 'แก้ไขหนังสือเรียบร้อยแล้ว', [
                    { text: 'ตกลง', onPress: () => router.back() },
                ]);
            } else {
                await bookAPI.create(formData);
                Alert.alert('สำเร็จ', 'เพิ่มหนังสือเรียบร้อยแล้ว', [
                    { text: 'ตกลง', onPress: () => router.back() },
                ]);
            }
        } catch (error: any) {
            Alert.alert('ข้อผิดพลาด', error.response?.data?.message || 'บันทึกไม่สำเร็จ');
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Back Button */}
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Text style={styles.backIcon}>←</Text>
                    <Text style={styles.backText}>กลับ</Text>
                </TouchableOpacity>

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>
                        {isEditing ? '✏️ แก้ไขหนังสือ' : '📚 เพิ่มหนังสือใหม่'}
                    </Text>
                </View>

                {Platform.OS === 'web' && (
                    <input
                        ref={fileInputRef as any}
                        type="file"
                        accept="image/*"
                        onChange={handleWebFileChange as any}
                        style={{ display: 'none' }}
                    />
                )}

                {/* Image Picker */}
                <TouchableOpacity onPress={handleImagePress} activeOpacity={0.8}>
                    <View style={styles.imageContainer}>
                        {bookImage ? (
                            <Image source={{ uri: bookImage }} style={styles.image} />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <Text style={styles.imagePlaceholderEmoji}>📷</Text>
                                <Text style={styles.imagePlaceholderText}>เลือกรูปหน้าปก</Text>
                            </View>
                        )}
                        <View style={styles.imageOverlay}>
                            <Text style={styles.imageOverlayText}>📸 เปลี่ยนรูป</Text>
                        </View>
                    </View>
                </TouchableOpacity>

                {/* Form */}
                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>📖</Text>
                            <Text style={styles.label}>ชื่อหนังสือ *</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="เช่น Harry Potter"
                            placeholderTextColor={theme.textMuted}
                            value={title}
                            onChangeText={setTitle}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>✍️</Text>
                            <Text style={styles.label}>ผู้แต่ง *</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="เช่น J.K. Rowling"
                            placeholderTextColor={theme.textMuted}
                            value={author}
                            onChangeText={setAuthor}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>📝</Text>
                            <Text style={styles.label}>รายละเอียด</Text>
                        </View>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="เรื่องย่อ..."
                            placeholderTextColor={theme.textMuted}
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>📂</Text>
                            <Text style={styles.label}>หมวดหมู่</Text>
                        </View>
                        <View style={styles.categoryContainer}>
                            {categories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.key}
                                    style={[
                                        styles.categoryOption,
                                        category === cat.key && styles.categoryOptionActive,
                                    ]}
                                    onPress={() => setCategory(cat.key)}
                                >
                                    <Text
                                        style={[
                                            styles.categoryOptionText,
                                            category === cat.key && styles.categoryOptionTextActive,
                                        ]}
                                    >
                                        {cat.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>📊</Text>
                            <Text style={styles.label}>สถานะ</Text>
                        </View>
                        <View style={styles.toggleContainer}>
                            <TouchableOpacity
                                style={[styles.toggleOption, status === 'available' && styles.toggleOptionActive]}
                                onPress={() => setStatus('available')}
                            >
                                <Text style={[styles.toggleText, status === 'available' && styles.toggleTextActive]}>
                                    ✅ ว่าง
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.toggleOption, status === 'borrowed' && styles.toggleOptionBorrowed]}
                                onPress={() => setStatus('borrowed')}
                            >
                                <Text style={[styles.toggleText, status === 'borrowed' && styles.toggleTextActive]}>
                                    📚 ถูกยืม
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Buttons */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.saveButton, isLoading && styles.buttonDisabled]}
                        onPress={handleSave}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={theme.bgDark} />
                        ) : (
                            <Text style={styles.saveButtonText}>
                                {isEditing ? '💾 บันทึกการแก้ไข' : '✨ เพิ่มหนังสือ'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => router.back()}
                        disabled={isLoading}
                    >
                        <Text style={styles.cancelButtonText}>ยกเลิก</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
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
    scrollContent: {
        padding: 24,
        paddingBottom: 40,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        marginTop: 40,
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
        marginBottom: 24,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: theme.textPrimary,
    },
    imageContainer: {
        height: 280,
        backgroundColor: theme.bgCard,
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 28,
        alignSelf: 'center',
        width: 190,
        borderWidth: 2,
        borderColor: theme.border,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imagePlaceholderEmoji: {
        fontSize: 52,
        marginBottom: 12,
    },
    imagePlaceholderText: {
        color: theme.textMuted,
        fontSize: 14,
    },
    imageOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 10,
        alignItems: 'center',
    },
    imageOverlayText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
    form: {
        marginBottom: 24,
    },
    inputContainer: {
        marginBottom: 22,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    labelIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    label: {
        color: theme.textPrimary,
        fontSize: 14,
        fontWeight: '700',
    },
    input: {
        backgroundColor: theme.bgCard,
        borderRadius: 14,
        padding: 16,
        fontSize: 16,
        color: theme.textPrimary,
        borderWidth: 2,
        borderColor: theme.border,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    categoryOption: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: theme.bgCard,
        borderWidth: 2,
        borderColor: theme.border,
    },
    categoryOptionActive: {
        backgroundColor: theme.primary,
        borderColor: theme.primaryLight,
    },
    categoryOptionText: {
        color: theme.textMuted,
        fontSize: 13,
        fontWeight: '600',
    },
    categoryOptionTextActive: {
        color: theme.bgDark,
    },
    toggleContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    toggleOption: {
        flex: 1,
        padding: 16,
        borderRadius: 14,
        backgroundColor: theme.bgCard,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.border,
    },
    toggleOptionActive: {
        backgroundColor: theme.success,
        borderColor: theme.success,
    },
    toggleOptionBorrowed: {
        backgroundColor: theme.danger,
        borderColor: theme.danger,
    },
    toggleText: {
        color: theme.textMuted,
        fontSize: 14,
        fontWeight: '600',
    },
    toggleTextActive: {
        color: '#fff',
    },
    buttonContainer: {
        gap: 14,
    },
    saveButton: {
        backgroundColor: theme.primary,
        borderRadius: 16,
        padding: 18,
        alignItems: 'center',
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    saveButtonText: {
        color: theme.bgDark,
        fontSize: 18,
        fontWeight: 'bold',
    },
    cancelButton: {
        backgroundColor: 'transparent',
        borderRadius: 16,
        padding: 18,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.border,
    },
    cancelButtonText: {
        color: theme.textMuted,
        fontSize: 16,
        fontWeight: '600',
    },
});
