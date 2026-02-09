import React, { useState, useRef } from 'react';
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
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/context/AuthContext';
import { authAPI, getBaseUrl } from '@/services/api';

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

export default function EditProfileScreen() {
    const { user, refreshUser } = useAuth();
    const [username, setUsername] = useState(user?.username || '');
    const [email, setEmail] = useState(user?.email || '');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [profileImage, setProfileImage] = useState<string | null>(
        user?.profileImage ? `${getBaseUrl()}${user.profileImage}` : null
    );
    const [selectedImage, setSelectedImage] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleWebFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                Alert.alert('แจ้งเตือน', 'กรุณาเลือกไฟล์รูปภาพเท่านั้น');
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                setProfileImage(e.target?.result as string);
                setSelectedImage(file);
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
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setProfileImage(result.assets[0].uri);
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
        if (!username.trim()) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกชื่อผู้ใช้');
            return;
        }

        if (newPassword && newPassword !== confirmPassword) {
            Alert.alert('แจ้งเตือน', 'รหัสผ่านใหม่ไม่ตรงกัน');
            return;
        }

        if (newPassword && newPassword.length < 6) {
            Alert.alert('แจ้งเตือน', 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
            return;
        }

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('username', username.trim());

            if (newPassword) {
                formData.append('currentPassword', currentPassword);
                formData.append('newPassword', newPassword);
            }

            if (selectedImage) {
                if (Platform.OS === 'web') {
                    formData.append('profileImage', selectedImage);
                } else {
                    const filename = selectedImage.uri.split('/').pop();
                    const match = /\.(\w+)$/.exec(filename || '');
                    const type = match ? `image/${match[1]}` : 'image/jpeg';
                    formData.append('profileImage', {
                        uri: selectedImage.uri,
                        name: filename || 'profile.jpg',
                        type,
                    } as any);
                }
            }

            await authAPI.updateProfile(formData);
            await refreshUser();

            Alert.alert('สำเร็จ', 'อัปเดตโปรไฟล์เรียบร้อยแล้ว', [
                { text: 'ตกลง', onPress: () => router.back() }
            ]);
        } catch (error: any) {
            Alert.alert('ข้อผิดพลาด', error.response?.data?.message || 'อัปเดตไม่สำเร็จ');
        } finally {
            setIsLoading(false);
        }
    };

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
                    <Text style={styles.headerTitle}>✏️ แก้ไขโปรไฟล์</Text>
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

                {/* Profile Image */}
                <TouchableOpacity onPress={handleImagePress} activeOpacity={0.8}>
                    <View style={styles.avatarContainer}>
                        {profileImage ? (
                            <Image source={{ uri: profileImage }} style={styles.avatar} />
                        ) : (
                            <View style={styles.avatarPlaceholder}>
                                <Text style={styles.avatarText}>
                                    {username.charAt(0).toUpperCase()}
                                </Text>
                            </View>
                        )}
                        <View style={styles.cameraIcon}>
                            <Text style={{ fontSize: 16 }}>📷</Text>
                        </View>
                    </View>
                </TouchableOpacity>
                <Text style={styles.changePhotoText}>แตะเพื่อเปลี่ยนรูปโปรไฟล์</Text>

                {/* Form */}
                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>👤</Text>
                            <Text style={styles.label}>ชื่อผู้ใช้</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Username"
                            placeholderTextColor={theme.textMuted}
                            value={username}
                            onChangeText={setUsername}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>📧</Text>
                            <Text style={styles.label}>อีเมล</Text>
                        </View>
                        <TextInput
                            style={[styles.input, styles.inputDisabled]}
                            value={email}
                            editable={false}
                        />
                        <Text style={styles.helperText}>ไม่สามารถเปลี่ยนอีเมลได้</Text>
                    </View>

                    <View style={styles.divider}>
                        <Text style={styles.dividerText}>🔐 เปลี่ยนรหัสผ่าน (ไม่จำเป็น)</Text>
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>🔑</Text>
                            <Text style={styles.label}>รหัสผ่านปัจจุบัน</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="กรอกรหัสผ่านปัจจุบัน"
                            placeholderTextColor={theme.textMuted}
                            value={currentPassword}
                            onChangeText={setCurrentPassword}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>🔒</Text>
                            <Text style={styles.label}>รหัสผ่านใหม่</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="อย่างน้อย 6 ตัวอักษร"
                            placeholderTextColor={theme.textMuted}
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>🔒</Text>
                            <Text style={styles.label}>ยืนยันรหัสผ่านใหม่</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                            placeholderTextColor={theme.textMuted}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                        />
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
                            <Text style={styles.saveButtonText}>💾 บันทึกการเปลี่ยนแปลง</Text>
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
        marginBottom: 32,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: theme.textPrimary,
    },
    avatarContainer: {
        width: 120,
        height: 120,
        alignSelf: 'center',
        position: 'relative',
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        borderColor: theme.primary,
    },
    avatarPlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: theme.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: theme.bgDark,
    },
    cameraIcon: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: theme.primary,
    },
    changePhotoText: {
        color: theme.textMuted,
        fontSize: 13,
        textAlign: 'center',
        marginTop: 12,
        marginBottom: 32,
    },
    form: {
        marginBottom: 24,
    },
    inputContainer: {
        marginBottom: 20,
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
    inputDisabled: {
        opacity: 0.6,
    },
    helperText: {
        color: theme.textMuted,
        fontSize: 12,
        marginTop: 6,
        marginLeft: 4,
    },
    divider: {
        marginVertical: 20,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: theme.border,
    },
    dividerText: {
        color: theme.textSecondary,
        fontSize: 14,
        fontWeight: '600',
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
        fontSize: 17,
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
