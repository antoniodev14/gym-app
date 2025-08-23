import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { router } from 'expo-router';

// 🔔 Componente de alertas personalizadas
function CustomAlert({
  type,
  message,
  onClose,
}: {
  type: 'success' | 'error';
  message: string;
  onClose: () => void;
}) {
  const bg = type === 'success' ? '#064e3b' : '#7f1d1d';
  const border = type === 'success' ? '#10b981' : '#f87171';
  const icon =
    type === 'success' ? 'checkmark-circle-outline' : 'alert-circle-outline';

  return (
    <View
      style={{
        backgroundColor: bg,
        borderLeftWidth: 5,
        borderLeftColor: border,
        padding: 12,
        borderRadius: 12,
        marginBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <Ionicons name={icon} size={22} color="white" style={{ marginRight: 8 }} />
      <Text style={{ color: 'white', flex: 1 }}>{message}</Text>
      <TouchableOpacity onPress={onClose}>
        <Ionicons name="close" size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // 🚪 Login normal
  const onLogin = async () => {
    setAlert(null);

    if (!email || !password) {
      setAlert({ type: 'error', msg: 'Introduce usuario y contraseña' });
      return;
    }

    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      setAlert({ type: 'success', msg: 'Acceso correcto, redirigiendo…' });
      setTimeout(() => router.replace('/owner/gym'), 1000);
    } catch (e: any) {
      setAlert({ type: 'error', msg: e?.message ?? 'Error al iniciar sesión' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: '#0b0d11' }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-start' }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Curvas decorativas */}
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 220 }}>
          <Svg width="100%" height="100%" viewBox="0 0 400 220">
            <Path
              d="M0,180 C80,100 190,60 320,30 L400,10 L400,0 L0,0 Z"
              fill="#ff4d3d33"
            />
            <Path
              d="M0,175 C80,95 190,55 320,25"
              stroke="#ff4d3d"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
          </Svg>
        </View>
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 220 }}>
          <Svg width="100%" height="100%" viewBox="0 0 400 220">
            <Path
              d="M0,220 L0,210 C120,220 250,160 400,120 L400,220 Z"
              fill="#1aa3ff33"
            />
            <Path
              d="M0,205 C120,215 250,155 400,115"
              stroke="#1aa3ff"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
          </Svg>
        </View>

        {/* Formulario */}
        <View style={{ flex: 1, paddingHorizontal: 28, marginTop: 100 }}>
          {alert && (
            <CustomAlert type={alert.type} message={alert.msg} onClose={() => setAlert(null)} />
          )}

          <Text
            style={{
              color: 'white',
              fontSize: 42,
              fontWeight: '700',
              marginBottom: 30,
              alignSelf: 'center',
            }}
          >
            Login
          </Text>

          {/* Email */}
          <View style={{ backgroundColor: '#12151b', borderColor: '#2a2f39', borderWidth: 1, borderRadius: 18, paddingHorizontal: 16, height: 58, flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
            <Ionicons name="person-outline" size={20} color="#6b7280" style={{ marginRight: 8 }} />
            <TextInput
              placeholder="Usuario (email)"
              placeholderTextColor="#6b7280"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={{ color: '#e5e7eb', flex: 1, fontSize: 16 }}
            />
          </View>

          {/* Contraseña */}
          <View style={{ backgroundColor: '#12151b', borderColor: '#2a2f39', borderWidth: 1, borderRadius: 18, paddingHorizontal: 16, height: 58, flexDirection: 'row', alignItems: 'center', marginBottom: 24 }}>
            <Ionicons name="lock-closed-outline" size={20} color="#6b7280" style={{ marginRight: 8 }} />
            <TextInput
              placeholder="Contraseña"
              placeholderTextColor="#6b7280"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={{ color: '#e5e7eb', flex: 1, fontSize: 16 }}
            />
          </View>

          {/* Botón Acceso */}
          <TouchableOpacity
            onPress={onLogin}
            disabled={loading}
            style={{
              backgroundColor: '#1f2937',
              alignSelf: 'center',
              paddingHorizontal: 28,
              height: 54,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000',
              shadowOpacity: 0.3,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              elevation: 4,
            }}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={{ color: 'white', fontSize: 18, fontWeight: '600' }}>
                Acceso
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
