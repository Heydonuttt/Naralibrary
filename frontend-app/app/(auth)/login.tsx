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

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกอีเมลและรหัสผ่าน');
            return;
        }

        setIsLoading(true);
        try {
            await login(email, password);
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('ข้อผิดพลาด', error.message || 'เข้าสู่ระบบไม่สำเร็จ');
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
                        <Text style={styles.logo}>📚</Text>
                    </View>
                    <Text style={styles.title}>NaraLibrary</Text>
                    <Text style={styles.subtitle}>ยินดีต้อนรับกลับมา</Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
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
                            placeholder="••••••••"
                            placeholderTextColor={theme.textMuted}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, isLoading && styles.buttonDisabled]}
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={theme.bgDark} />
                        ) : (
                            <>
                                <Text style={styles.buttonIcon}>🚀</Text>
                                <Text style={styles.buttonText}>เข้าสู่ระบบ</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <View style={styles.dividerContainer}>
                        <View style={styles.divider} />
                        <Text style={styles.dividerText}>หรือ</Text>
                        <View style={styles.divider} />
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>ยังไม่มีบัญชี? </Text>
                        <Link href="/(auth)/register" asChild>
                            <TouchableOpacity>
                                <Text style={styles.linkText}>สมัครสมาชิกเลย</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </View>

                {/* Bottom Decoration */}
                <View style={styles.bottomDecor}>
                    <Text style={styles.quoteText}>"อ่านหนังสือ เปิดโลกกว้าง"</Text>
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
        top: -100,
        right: -50,
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: theme.primary,
        opacity: 0.1,
    },
    decorCircle2: {
        position: 'absolute',
        top: -50,
        left: -100,
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: theme.primaryLight,
        opacity: 0.08,
    },
    header: {
        alignItems: 'center',
        marginBottom: 48,
    },
    logoContainer: {
        width: 100,
        height: 100,
        borderRadius: 32,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 3,
        borderColor: theme.primary,
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 10,
    },
    logo: {
        fontSize: 52,
    },
    title: {
        fontSize: 36,
        fontWeight: '900',
        color: theme.primary,
        marginBottom: 8,
        letterSpacing: 2,
    },
    subtitle: {
        fontSize: 16,
        color: theme.textSecondary,
    },
    form: {
        width: '100%',
        maxWidth: 400,
        alignSelf: 'center',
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
        borderRadius: 16,
        padding: 18,
        fontSize: 16,
        color: theme.textPrimary,
        borderWidth: 2,
        borderColor: theme.border,
    },
    button: {
        backgroundColor: theme.primary,
        borderRadius: 16,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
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
        fontSize: 18,
        fontWeight: 'bold',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 28,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: theme.border,
    },
    dividerText: {
        color: theme.textMuted,
        marginHorizontal: 16,
        fontSize: 14,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    footerText: {
        color: theme.textSecondary,
        fontSize: 15,
    },
    linkText: {
        color: theme.primary,
        fontSize: 15,
        fontWeight: 'bold',
    },
    bottomDecor: {
        marginTop: 48,
        alignItems: 'center',
    },
    quoteText: {
        color: theme.textMuted,
        fontSize: 14,
        fontStyle: 'italic',
    },
});
