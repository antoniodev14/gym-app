import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { supabase } from '../../../lib/supabase';
import { Ionicons } from '@expo/vector-icons';

type Article = {
  id: string;
  title: string;
  content: string | null;
  created_at: string;
};

export default function ForumSectionScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const [articles, setArticles] = useState<Article[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const loadArticles = async () => {
    const { data, error } = await supabase
      .from('forum_articles')
      .select('id,title,content,created_at')
      .eq('section_id', id as string)
      .order('created_at', { ascending: false });
    if (!error) setArticles((data as Article[]) ?? []);
  };

  useEffect(() => {
    if (id) loadArticles();
  }, [id]);

  const addArticle = async () => {
    if (!title.trim()) return;
    const { error } = await supabase.from('forum_articles').insert({
      section_id: id,
      title,
      content,
    });
    if (!error) {
      setTitle('');
      setContent('');
      setShowModal(false);
      loadArticles();
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0b0d11' }}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          position: 'absolute',
          top: 30,
          left: 20,
          zIndex: 10,
          backgroundColor: 'rgba(17,24,39,0.7)',
          padding: 8,
          borderRadius: 20,
        }}
      >
        <Ionicons name="arrow-back" size={22} color="#fff" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 80 }}>
        <Text
          style={{
            color: '#e5e7eb',
            fontSize: 24,
            fontWeight: '700',
            marginBottom: 16,
          }}
        >
          {name || 'Sección'}
        </Text>

        {articles.map((a) => (
          <View
            key={a.id}
            style={{
              backgroundColor: '#111827',
              borderRadius: 12,
              padding: 16,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: '#1f2937',
            }}
          >
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
              {a.title}
            </Text>
            {a.content ? (
              <Text style={{ color: '#d1d5db', marginTop: 6 }}>{a.content}</Text>
            ) : null}
          </View>
        ))}
        {articles.length === 0 && (
          <Text style={{ color: '#9ca3af', fontSize: 14 }}>
            Sin artículos disponibles
          </Text>
        )}
      </ScrollView>

      <TouchableOpacity
        onPress={() => setShowModal(true)}
        style={{
          position: 'absolute',
          right: 24,
          bottom: 24,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: '#1f2937',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: '#374151',
        }}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal visible={showModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <View style={{ backgroundColor: '#111827', borderRadius: 12, padding: 16 }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 12 }}>
              Nuevo artículo
            </Text>
            <TextInput
              placeholder="Título"
              placeholderTextColor="#6b7280"
              value={title}
              onChangeText={setTitle}
              style={{
                borderWidth: 1,
                borderColor: '#374151',
                borderRadius: 8,
                padding: 8,
                color: '#fff',
                marginBottom: 12,
              }}
            />
            <TextInput
              placeholder="Contenido"
              placeholderTextColor="#6b7280"
              value={content}
              onChangeText={setContent}
              multiline
              style={{
                borderWidth: 1,
                borderColor: '#374151',
                borderRadius: 8,
                padding: 8,
                color: '#fff',
                height: 100,
                textAlignVertical: 'top',
              }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 }}>
              <TouchableOpacity onPress={() => setShowModal(false)} style={{ marginRight: 12 }}>
                <Text style={{ color: '#9ca3af' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={addArticle}>
                <Text style={{ color: '#60a5fa', fontWeight: '600' }}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}