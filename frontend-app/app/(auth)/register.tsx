import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Link, router } from 'expo-router';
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
};

export default function RegisterScreen() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { register } = useAuth();

    const handleRegister = async () => {
        if (!username || !email || !password || !confirmPassword) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('แจ้งเตือน', 'รหัสผ่านไม่ตรงกัน');
            return;
        }

        if (password.length < 6) {
            Alert.alert('แจ้งเตือน', 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
            return;
        }

        setIsLoading(true);
        try {
            await register(username, email, password);
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('ข้อผิดพลาด', error.message || 'สมัครสมาชิกไม่สำเร็จ');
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
                {/* Decorative Elements */}
                <View style={styles.decorTop}>
                    <View style={styles.decorCircle1} />
                    <View style={styles.decorCircle2} />
                </View>

                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logo}>📖</Text>
                    </View>
                    <Text style={styles.title}>สมัครสมาชิก</Text>
                    <Text style={styles.subtitle}>สร้างบัญชี NaraLibrary ใหม่</Text>
                </View>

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
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>📧</Text>
                            <Text style={styles.label}>อีเมล</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="your@email.com"
                            placeholderTextColor={theme.textMuted}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>🔐</Text>
                            <Text style={styles.label}>รหัสผ่าน</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="อย่างน้อย 6 ตัวอักษร"
                            placeholderTextColor={theme.textMuted}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.labelRow}>
                            <Text style={styles.labelIcon}>🔒</Text>
                            <Text style={styles.label}>ยืนยันรหัสผ่าน</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="กรอกรหัสผ่านอีกครั้ง"
                            placeholderTextColor={theme.textMuted}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, isLoading && styles.buttonDisabled]}
                        onPress={handleRegister}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={theme.bgDark} />
                        ) : (
                            <>
                                <Text style={styles.buttonIcon}>✨</Text>
                                <Text style={styles.buttonText}>สมัครสมาชิก</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <View style={styles.termsContainer}>
                        <Text style={styles.termsText}>
                            การสมัครสมาชิก หมายความว่าคุณยอมรับ{' '}
                            <Text style={styles.termsLink}>ข้อกำหนดการใช้งาน</Text>
                        </Text>
                    </View>

                    <View style={styles.dividerContainer}>
                        <View style={styles.divider} />
                        <Text style={styles.dividerText}>หรือ</Text>
                        <View style={styles.divider} />
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>มีบัญชีอยู่แล้ว? </Text>
                        <Link href="/(auth)/login" asChild>
                            <TouchableOpacity>
                                <Text style={styles.linkText}>เข้าสู่ระบบ</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>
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
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    decorTop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 200,
    },
    decorCircle1: {
        position: 'absolute',
        top: -80,
        left: -60,
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: theme.primaryLight,
        opacity: 0.1,
    },
    decorCircle2: {
        position: 'absolute',
        top: -30,
        right: -80,
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: theme.primary,
        opacity: 0.08,
    },
    header: {
        alignItems: 'center',
        marginBottom: 36,
    },
    logoContainer: {
        width: 90,
        height: 90,
        borderRadius: 28,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 18,
        borderWidth: 3,
        borderColor: theme.primary,
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 8,
    },
    logo: {
        fontSize: 44,
    },
    title: {
        fontSize: 30,
        fontWeight: '900',
        color: theme.textPrimary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: theme.textSecondary,
    },
    form: {
        width: '100%',
        maxWidth: 400,
        alignSelf: 'center',
    },
    inputContainer: {
        marginBottom: 18,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    labelIcon: {
        fontSize: 14,
        marginRight: 8,
    },
    label: {
        color: theme.textPrimary,
        fontSize: 13,
        fontWeight: '700',
    },
    input: {
        backgroundColor: theme.bgCard,
        borderRadius: 14,
        padding: 16,
        fontSize: 15,
        color: theme.textPrimary,
        borderWidth: 2,
        borderColor: theme.border,
    },
    button: {
        backgroundColor: theme.primary,
        borderRadius: 14,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 8,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonIcon: {
        fontSize: 18,
        marginRight: 10,
    },
    buttonText: {
        color: theme.bgDark,
        fontSize: 17,
        fontWeight: 'bold',
    },
    termsContainer: {
        marginTop: 16,
        alignItems: 'center',
    },
    termsText: {
        color: theme.textMuted,
        fontSize: 12,
        textAlign: 'center',
    },
    termsLink: {
        color: theme.primary,
        fontWeight: '600',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: theme.border,
    },
    dividerText: {
        color: theme.textMuted,
        marginHorizontal: 16,
        fontSize: 13,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    footerText: {
        color: theme.textSecondary,
        fontSize: 14,
    },
    linkText: {
        color: theme.primary,
        fontSize: 14,
        fontWeight: 'bold',
    },
});
