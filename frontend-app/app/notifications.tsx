import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Switch,
    ScrollView,
    TouchableOpacity,
    Platform,
} from 'react-native';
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
};

export default function NotificationsScreen() {
    const [borrowReminder, setBorrowReminder] = useState(true);
    const [dueReminder, setDueReminder] = useState(true);
    const [overdueAlert, setOverdueAlert] = useState(true);
    const [newBooks, setNewBooks] = useState(false);
    const [promotions, setPromotions] = useState(false);
    const [emailNotif, setEmailNotif] = useState(true);
    const [pushNotif, setPushNotif] = useState(true);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <Text style={styles.backIcon}>←</Text>
                <Text style={styles.backText}>กลับ</Text>
            </TouchableOpacity>

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>🔔 การแจ้งเตือน</Text>
                <Text style={styles.headerSubtitle}>ปรับแต่งการแจ้งเตือนตามต้องการ</Text>
            </View>

            {/* Borrow Notifications */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📚 การยืม-คืน</Text>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <View style={styles.settingIconContainer}>
                            <Text style={styles.settingIcon}>📖</Text>
                        </View>
                        <View style={styles.settingText}>
                            <Text style={styles.settingLabel}>ยืนยันการยืม</Text>
                            <Text style={styles.settingDesc}>แจ้งเตือนเมื่อยืมหนังสือสำเร็จ</Text>
                        </View>
                    </View>
                    <Switch
                        value={borrowReminder}
                        onValueChange={setBorrowReminder}
                        trackColor={{ false: theme.bgInput, true: theme.primaryLight }}
                        thumbColor={borrowReminder ? theme.primary : theme.textMuted}
                    />
                </View>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <View style={styles.settingIconContainer}>
                            <Text style={styles.settingIcon}>⏰</Text>
                        </View>
                        <View style={styles.settingText}>
                            <Text style={styles.settingLabel}>ใกล้ครบกำหนด</Text>
                            <Text style={styles.settingDesc}>แจ้งเตือน 3 วันก่อนครบกำหนดคืน</Text>
                        </View>
                    </View>
                    <Switch
                        value={dueReminder}
                        onValueChange={setDueReminder}
                        trackColor={{ false: theme.bgInput, true: theme.primaryLight }}
                        thumbColor={dueReminder ? theme.primary : theme.textMuted}
                    />
                </View>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <View style={styles.settingIconContainer}>
                            <Text style={styles.settingIcon}>⚠️</Text>
                        </View>
                        <View style={styles.settingText}>
                            <Text style={styles.settingLabel}>เกินกำหนดคืน</Text>
                            <Text style={styles.settingDesc}>แจ้งเตือนเมื่อเลยกำหนดคืน</Text>
                        </View>
                    </View>
                    <Switch
                        value={overdueAlert}
                        onValueChange={setOverdueAlert}
                        trackColor={{ false: theme.bgInput, true: theme.primaryLight }}
                        thumbColor={overdueAlert ? theme.primary : theme.textMuted}
                    />
                </View>
            </View>

            {/* News & Updates */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>✨ ข่าวสารและอัปเดต</Text>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <View style={styles.settingIconContainer}>
                            <Text style={styles.settingIcon}>📚</Text>
                        </View>
                        <View style={styles.settingText}>
                            <Text style={styles.settingLabel}>หนังสือใหม่</Text>
                            <Text style={styles.settingDesc}>แจ้งเตือนเมื่อมีหนังสือใหม่เข้า</Text>
                        </View>
                    </View>
                    <Switch
                        value={newBooks}
                        onValueChange={setNewBooks}
                        trackColor={{ false: theme.bgInput, true: theme.primaryLight }}
                        thumbColor={newBooks ? theme.primary : theme.textMuted}
                    />
                </View>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <View style={styles.settingIconContainer}>
                            <Text style={styles.settingIcon}>🎁</Text>
                        </View>
                        <View style={styles.settingText}>
                            <Text style={styles.settingLabel}>โปรโมชั่นและกิจกรรม</Text>
                            <Text style={styles.settingDesc}>รับข่าวสารกิจกรรมพิเศษ</Text>
                        </View>
                    </View>
                    <Switch
                        value={promotions}
                        onValueChange={setPromotions}
                        trackColor={{ false: theme.bgInput, true: theme.primaryLight }}
                        thumbColor={promotions ? theme.primary : theme.textMuted}
                    />
                </View>
            </View>

            {/* Notification Channels */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📬 ช่องทางการแจ้งเตือน</Text>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <View style={styles.settingIconContainer}>
                            <Text style={styles.settingIcon}>📧</Text>
                        </View>
                        <View style={styles.settingText}>
                            <Text style={styles.settingLabel}>อีเมล</Text>
                            <Text style={styles.settingDesc}>รับการแจ้งเตือนทางอีเมล</Text>
                        </View>
                    </View>
                    <Switch
                        value={emailNotif}
                        onValueChange={setEmailNotif}
                        trackColor={{ false: theme.bgInput, true: theme.primaryLight }}
                        thumbColor={emailNotif ? theme.primary : theme.textMuted}
                    />
                </View>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <View style={styles.settingIconContainer}>
                            <Text style={styles.settingIcon}>📱</Text>
                        </View>
                        <View style={styles.settingText}>
                            <Text style={styles.settingLabel}>Push Notification</Text>
                            <Text style={styles.settingDesc}>รับการแจ้งเตือนบนอุปกรณ์</Text>
                        </View>
                    </View>
                    <Switch
                        value={pushNotif}
                        onValueChange={setPushNotif}
                        trackColor={{ false: theme.bgInput, true: theme.primaryLight }}
                        thumbColor={pushNotif ? theme.primary : theme.textMuted}
                    />
                </View>
            </View>

            {/* Info */}
            <View style={styles.infoCard}>
                <Text style={styles.infoIcon}>💡</Text>
                <Text style={styles.infoText}>
                    การตั้งค่าการแจ้งเตือนจะถูกบันทึกอัตโนมัติ
                </Text>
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
        marginBottom: 28,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: theme.textPrimary,
        marginBottom: 8,
    },
    headerSubtitle: {
        fontSize: 15,
        color: theme.textSecondary,
    },
    section: {
        marginBottom: 28,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.textPrimary,
        marginBottom: 14,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: theme.bgCard,
        padding: 16,
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: theme.border,
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    settingIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: theme.bgInput,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    settingIcon: {
        fontSize: 20,
    },
    settingText: {
        flex: 1,
    },
    settingLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: theme.textPrimary,
        marginBottom: 4,
    },
    settingDesc: {
        fontSize: 12,
        color: theme.textMuted,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${theme.primary}15`,
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: `${theme.primary}30`,
    },
    infoIcon: {
        fontSize: 20,
        marginRight: 12,
    },
    infoText: {
        flex: 1,
        color: theme.textSecondary,
        fontSize: 13,
    },
});
