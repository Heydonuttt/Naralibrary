import { Link, router } from 'expo-router';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';

// Theme Colors
const theme = {
  primary: '#F59E0B',
  bgDark: '#1A1814',
  bgCard: '#2D2A24',
  textPrimary: '#FFFBEB',
  textMuted: '#9C8E7C',
};

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>📌 Modal Information</Text>
        <Text style={styles.description}>
          นี่เป็นหน้าตัวอย่าง Modal ที่คุณสามารถนำไปประยุกต์ใช้กับฟีเจอร์อื่นๆ ได้
        </Text>

        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>ปิดหน้าต่าง</Text>
        </TouchableOpacity>
      </View>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.bgDark,
    padding: 20,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.bgCard,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.primary,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: theme.primary,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: theme.textMuted,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  button: {
    backgroundColor: theme.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonText: {
    color: theme.bgDark,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
