import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Alert,
    ScrollView,
    Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { getBaseUrl } from '@/services/api';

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

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const { theme: appTheme, toggleTheme, language, setLanguage, t } = useSettings();

    const handleLogout = () => {
        if (Platform.OS === 'web') {
            if (window.confirm(t('confirmLogout'))) {
                logout();
                router.replace('/(auth)/login');
            }
        } else {
            Alert.alert(t('confirm'), t('confirmLogout'), [
                { text: t('cancel'), style: 'cancel' },
                {
                    text: t('logout'),
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        router.replace('/(auth)/login');
                    },
                },
            ]);
        }
    };

    const handleLanguagePress = () => {
        if (Platform.OS === 'web') {
            const newLang = language === 'th' ? 'en' : 'th';
            setLanguage(newLang);
        } else {
            Alert.alert(t('selectLanguage'), '', [
                { text: 'ไทย', onPress: () => setLanguage('th') },
                { text: 'English', onPress: () => setLanguage('en') },
                { text: t('cancel'), style: 'cancel' },
            ]);
        }
    };

    if (!user) {
        return (
            <View style={styles.loginContainer}>
                <View style={styles.decorCircle1} />
                <View style={styles.decorCircle2} />
                <View style={styles.loginContent}>
                    <View style={styles.loginLogoContainer}>
                        <Text style={styles.loginLogo}>📚</Text>
                    </View>
                    <Text style={styles.loginTitle}>{t('welcome')}</Text>
                    <Text style={styles.loginSubtitle}>{t('loginParams')}</Text>
                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={() => router.push('/(auth)/login')}
                    >
                        <Text style={styles.loginButtonIcon}>🚀</Text>
                        <Text style={styles.loginButtonText}>{t('login')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.registerButton}
                        onPress={() => router.push('/(auth)/register')}
                    >
                        <Text style={styles.registerButtonText}>{t('register')}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Profile Header */}
            <View style={styles.profileHeader}>
                <View style={styles.headerDecor} />
                <View style={styles.avatarContainer}>
                    {user.profileImage ? (
                        <Image
                            source={{ uri: `${getBaseUrl()}${user.profileImage}` }}
                            style={styles.avatar}
                        />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarText}>
                                {user.username.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                    )}
                    {user.role === 'admin' && (
                        <View style={styles.adminCrown}>
                            <Text style={styles.crownEmoji}>👑</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.username}>{user.username}</Text>
                <Text style={styles.email}>{user.email}</Text>
                {user.role === 'admin' && (
                    <View style={styles.adminBadge}>
                        <Text style={styles.adminBadgeText}>Administrator</Text>
                    </View>
                )}
            </View>

            {/* Menu Sections */}
            <View style={styles.menuSection}>
                <Text style={styles.sectionTitle}>📋 {t('myAccount')}</Text>

                <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/edit-profile')}>
                    <View style={styles.menuIconContainer}>
                        <Text style={styles.menuIcon}>✏️</Text>
                    </View>
                    <Text style={styles.menuText}>{t('editProfile')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/orders')}>
                    <View style={styles.menuIconContainer}>
                        <Text style={styles.menuIcon}>📚</Text>
                    </View>
                    <Text style={styles.menuText}>{t('orderHistory')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.menuSection}>
                <Text style={styles.sectionTitle}>⚙️ {t('settings')}</Text>

                <TouchableOpacity style={styles.menuItem} onPress={toggleTheme}>
                    <View style={styles.menuIconContainer}>
                        <Text style={styles.menuIcon}>{appTheme === 'dark' ? '🌙' : '☀️'}</Text>
                    </View>
                    <Text style={styles.menuText}>{t('theme')}</Text>
                    <View style={styles.menuBadge}>
                        <Text style={styles.menuBadgeText}>{appTheme === 'dark' ? t('dark') : t('light')}</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem} onPress={handleLanguagePress}>
                    <View style={styles.menuIconContainer}>
                        <Text style={styles.menuIcon}>🌐</Text>
                    </View>
                    <Text style={styles.menuText}>{t('language')}</Text>
                    <View style={styles.menuBadge}>
                        <Text style={styles.menuBadgeText}>{language === 'th' ? 'ไทย' : 'EN'}</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/notifications')}>
                    <View style={styles.menuIconContainer}>
                        <Text style={styles.menuIcon}>🔔</Text>
                    </View>
                    <Text style={styles.menuText}>{t('notifications')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/about')}>
                    <View style={styles.menuIconContainer}>
                        <Text style={styles.menuIcon}>ℹ️</Text>
                    </View>
                    <Text style={styles.menuText}>{t('about')}</Text>
                    <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutIcon}>🚪</Text>
                <Text style={styles.logoutButtonText}>{t('logout')}</Text>
            </TouchableOpacity>

            <Text style={styles.version}>NaraLibrary v1.0.0</Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.bgDark,
    },
    content: {
        paddingBottom: 40,
    },
    // Login Screen
    loginContainer: {
        flex: 1,
        backgroundColor: theme.bgDark,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    decorCircle1: {
        position: 'absolute',
        top: '10%',
        right: -60,
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: theme.primary,
        opacity: 0.1,
    },
    decorCircle2: {
        position: 'absolute',
        bottom: '15%',
        left: -80,
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: theme.primaryLight,
        opacity: 0.08,
    },
    loginContent: {
        alignItems: 'center',
    },
    loginLogoContainer: {
        width: 120,
        height: 120,
        borderRadius: 40,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 3,
        borderColor: theme.primary,
    },
    loginLogo: {
        fontSize: 60,
    },
    loginTitle: {
        color: theme.textPrimary,
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    loginSubtitle: {
        color: theme.textSecondary,
        fontSize: 14,
        marginBottom: 36,
        textAlign: 'center',
    },
    loginButton: {
        backgroundColor: theme.primary,
        paddingHorizontal: 48,
        paddingVertical: 16,
        borderRadius: 16,
        marginBottom: 16,
        width: '100%',
        maxWidth: 320,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loginButtonIcon: {
        fontSize: 18,
        marginRight: 10,
    },
    loginButtonText: {
        color: theme.bgDark,
        fontSize: 17,
        fontWeight: 'bold',
    },
    registerButton: {
        backgroundColor: 'transparent',
        paddingHorizontal: 48,
        paddingVertical: 16,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: theme.primary,
        width: '100%',
        maxWidth: 320,
        alignItems: 'center',
    },
    registerButtonText: {
        color: theme.primary,
        fontSize: 17,
        fontWeight: 'bold',
    },
    // Profile Header
    profileHeader: {
        alignItems: 'center',
        paddingTop: 60,
        paddingBottom: 32,
        position: 'relative',
    },
    headerDecor: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 140,
        backgroundColor: theme.primary,
        opacity: 0.15,
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
    },
    avatarContainer: {
        marginBottom: 16,
        position: 'relative',
    },
    avatar: {
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 4,
        borderColor: theme.primary,
    },
    avatarPlaceholder: {
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: theme.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: theme.bgCard,
    },
    avatarText: {
        fontSize: 44,
        fontWeight: 'bold',
        color: theme.bgDark,
    },
    adminCrown: {
        position: 'absolute',
        top: -8,
        right: -8,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.primary,
    },
    crownEmoji: {
        fontSize: 18,
    },
    username: {
        color: theme.textPrimary,
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    email: {
        color: theme.textSecondary,
        fontSize: 15,
        marginBottom: 12,
    },
    adminBadge: {
        backgroundColor: theme.primary,
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 16,
    },
    adminBadgeText: {
        color: theme.bgDark,
        fontSize: 12,
        fontWeight: 'bold',
    },
    // Menu Sections
    menuSection: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionTitle: {
        color: theme.textMuted,
        fontSize: 13,
        fontWeight: '700',
        textTransform: 'uppercase',
        marginBottom: 12,
        letterSpacing: 1,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.bgCard,
        padding: 16,
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: theme.border,
    },
    menuIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: theme.bgInput,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    menuIcon: {
        fontSize: 20,
    },
    menuText: {
        flex: 1,
        color: theme.textPrimary,
        fontSize: 15,
        fontWeight: '600',
    },
    menuArrow: {
        color: theme.textMuted,
        fontSize: 24,
    },
    menuBadge: {
        backgroundColor: theme.primary,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 10,
    },
    menuBadgeText: {
        color: theme.bgDark,
        fontSize: 12,
        fontWeight: 'bold',
    },
    // Logout
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.danger,
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
        marginTop: 8,
    },
    logoutIcon: {
        fontSize: 18,
        marginRight: 10,
    },
    logoutButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    version: {
        color: theme.textMuted,
        fontSize: 12,
        textAlign: 'center',
        marginTop: 24,
    },
});
