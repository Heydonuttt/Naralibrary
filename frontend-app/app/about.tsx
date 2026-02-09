import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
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
};

export default function AboutScreen() {
    const handleLink = (url: string) => {
        Linking.openURL(url).catch(err => console.error('Error opening URL:', err));
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <Text style={styles.backIcon}>←</Text>
                <Text style={styles.backText}>กลับ</Text>
            </TouchableOpacity>

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logo}>📚</Text>
                </View>
                <Text style={styles.appName}>NaraLibrary</Text>
                <Text style={styles.version}>Version 1.0.0</Text>
                <Text style={styles.tagline}>ห้องสมุดดิจิทัลของคุณ</Text>
            </View>

            {/* About Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📖 เกี่ยวกับแอป</Text>
                <View style={styles.card}>
                    <Text style={styles.cardText}>
                        NaraLibrary เป็นระบบห้องสมุดดิจิทัลที่ช่วยให้คุณสามารถยืม-คืนหนังสือได้อย่างสะดวกสบาย
                        พร้อมระบบติดตามการยืมและแจ้งเตือนกำหนดคืน
                    </Text>
                </View>
            </View>

            {/* Features Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>✨ ฟีเจอร์หลัก</Text>
                <View style={styles.featureGrid}>
                    <View style={styles.featureItem}>
                        <Text style={styles.featureIcon}>📚</Text>
                        <Text style={styles.featureText}>เรียกดูหนังสือ</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <Text style={styles.featureIcon}>📖</Text>
                        <Text style={styles.featureText}>ยืมหนังสือ</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <Text style={styles.featureIcon}>📋</Text>
                        <Text style={styles.featureText}>ประวัติการยืม</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <Text style={styles.featureIcon}>🔔</Text>
                        <Text style={styles.featureText}>แจ้งเตือน</Text>
                    </View>
                </View>
            </View>

            {/* Rules Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📜 กฎการยืม</Text>
                <View style={styles.card}>
                    <View style={styles.ruleItem}>
                        <Text style={styles.ruleNumber}>1</Text>
                        <Text style={styles.ruleText}>สามารถยืมได้สูงสุด 5 เล่ม/คน</Text>
                    </View>
                    <View style={styles.ruleItem}>
                        <Text style={styles.ruleNumber}>2</Text>
                        <Text style={styles.ruleText}>ระยะเวลายืมสูงสุด 30 วัน</Text>
                    </View>
                    <View style={styles.ruleItem}>
                        <Text style={styles.ruleNumber}>3</Text>
                        <Text style={styles.ruleText}>กรุณาคืนหนังสือตรงเวลา</Text>
                    </View>
                    <View style={styles.ruleItem}>
                        <Text style={styles.ruleNumber}>4</Text>
                        <Text style={styles.ruleText}>ดูแลหนังสือให้อยู่ในสภาพดี</Text>
                    </View>
                </View>
            </View>

            {/* Developer Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>👨‍💻 ผู้พัฒนา</Text>
                <TouchableOpacity style={styles.developerCard}>
                    <View style={styles.developerAvatar}>
                        <Text style={{ fontSize: 28 }}>🧑‍💻</Text>
                    </View>
                    <View style={styles.developerInfo}>
                        <Text style={styles.developerName}>NaraLibrary Team</Text>
                        <Text style={styles.developerEmail}>support@naralibrary.com</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Legal Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>⚖️ ข้อกำหนด</Text>
                <TouchableOpacity style={styles.linkCard}>
                    <Text style={styles.linkIcon}>📄</Text>
                    <Text style={styles.linkText}>Privacy Policy</Text>
                    <Text style={styles.linkArrow}>›</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.linkCard}>
                    <Text style={styles.linkIcon}>📋</Text>
                    <Text style={styles.linkText}>Terms of Service</Text>
                    <Text style={styles.linkArrow}>›</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.linkCard}>
                    <Text style={styles.linkIcon}>📜</Text>
                    <Text style={styles.linkText}>Open Source Licenses</Text>
                    <Text style={styles.linkArrow}>›</Text>
                </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>Made with ❤️ in Thailand</Text>
                <Text style={styles.copyright}>© 2024 NaraLibrary. All rights reserved.</Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.bgDark,
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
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
        alignItems: 'center',
        marginBottom: 36,
    },
    logoContainer: {
        width: 100,
        height: 100,
        borderRadius: 32,
        backgroundColor: theme.bgCard,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 3,
        borderColor: theme.primary,
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 8,
    },
    logo: {
        fontSize: 50,
    },
    appName: {
        fontSize: 32,
        fontWeight: '900',
        color: theme.primary,
        marginBottom: 8,
        letterSpacing: 1,
    },
    version: {
        fontSize: 14,
        color: theme.textMuted,
        marginBottom: 4,
    },
    tagline: {
        fontSize: 15,
        color: theme.textSecondary,
    },
    section: {
        marginBottom: 28,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.textPrimary,
        marginBottom: 14,
    },
    card: {
        backgroundColor: theme.bgCard,
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: theme.border,
    },
    cardText: {
        color: theme.textSecondary,
        fontSize: 14,
        lineHeight: 22,
    },
    featureGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    featureItem: {
        width: '47%',
        backgroundColor: theme.bgCard,
        borderRadius: 14,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.border,
    },
    featureIcon: {
        fontSize: 28,
        marginBottom: 8,
    },
    featureText: {
        color: theme.textSecondary,
        fontSize: 13,
        fontWeight: '600',
    },
    ruleItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    ruleNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: theme.primary,
        color: theme.bgDark,
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
        lineHeight: 28,
        marginRight: 14,
    },
    ruleText: {
        flex: 1,
        color: theme.textSecondary,
        fontSize: 14,
    },
    developerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.bgCard,
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: theme.border,
    },
    developerAvatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: theme.bgInput,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    developerInfo: {
        flex: 1,
    },
    developerName: {
        color: theme.textPrimary,
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    developerEmail: {
        color: theme.textMuted,
        fontSize: 13,
    },
    linkCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.bgCard,
        borderRadius: 14,
        padding: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: theme.border,
    },
    linkIcon: {
        fontSize: 18,
        marginRight: 14,
    },
    linkText: {
        flex: 1,
        color: theme.textPrimary,
        fontSize: 15,
    },
    linkArrow: {
        color: theme.textMuted,
        fontSize: 22,
    },
    footer: {
        alignItems: 'center',
        paddingTop: 20,
    },
    footerText: {
        color: theme.textMuted,
        fontSize: 13,
        marginBottom: 6,
    },
    copyright: {
        color: theme.textMuted,
        fontSize: 11,
    },
});
