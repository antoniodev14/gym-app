import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ImageBackground,
  Linking,
  StyleSheet,
  Platform,
} from "react-native";
import { supabase } from "../../lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

type Gym = {
  id: string;
  name: string;
  auth_user_id: string;
  description: string | null;
  location: string;
  website: string;
  phone: string;
  banner_url: string | null;
  created_at: string;
};

type ForumSection = {
  id: string;
  title: string;
  gym_id: string;
  description: string;
  created_at: string;
};


const ensureHttp = (url: string) =>
  /^https?:\/\//i.test(url) ? url : `https://${url}`;

export default function GymScreen() {
  const [gym, setGym] = useState<Gym | null>(null);
  const [sections, setSections] = useState<ForumSection[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadSections = async (gymId: string) => {
    const { data, error } = await supabase
      .from("forum_sections")
      .select("id,title,description,gym_id,created_at")
      .eq("gym_id", gymId)
      .order("created_at", { ascending: false });
    if (!error) setSections((data as ForumSection[]) ?? []);
  };

  const load = async () => {
    const { data: { user }, } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from("gym")
      .select(
        "id,name,auth_user_id,description,location,website,phone,banner_url,created_at"
      )
      .eq("auth_user_id", user.id)
      .single();
     if (!error && data) {
      const g = data as Gym;
      setGym(g);
      await loadSections(g.id);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  const openMaps = (address: string) => {
    const query = encodeURIComponent(address);
    const url =
      Platform.OS === "ios"
        ? `http://maps.apple.com/?q=${query}`
        : `https://www.google.com/maps/search/?api=1&query=${query}`;
    Linking.openURL(url);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#0b0d11" }}
      contentContainerStyle={{ paddingBottom: 28 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#fff"
        />
      }
    >
      {/* Banner con título */}
      <View style={{ overflow: "hidden", backgroundColor: "#1e3a8a" }}>
        {gym?.banner_url ? (
          <ImageBackground
            source={{ uri: gym.banner_url }}
            style={{
              width: "100%",
              height: 200,
              justifyContent: "flex-end",
              alignItems: "flex-start",
            }}
            resizeMode="cover"
          >
            <View
              style={{
                ...StyleSheet.absoluteFillObject,
                backgroundColor: "rgba(0,0,0,0.35)",
              }}
            />
            <Text
              style={{
                color: "white",
                fontSize: 28,
                fontWeight: "800",
                paddingHorizontal: 16,
                paddingBottom: 18,
                textShadowColor: "rgba(0,0,0,0.35)",
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 3,
              }}
            >
              {gym?.name ?? "Mi Gimnasio"}
            </Text>
          </ImageBackground>
        ) : (
          <View
            style={{
              width: "100%",
              height: 200,
              justifyContent: "flex-end",
              alignItems: "flex-start",
            }}
          >
            {/* Degradado fallback */}
            <Svg height="200" width="100%" style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor="#6d28d9" stopOpacity="1" />
                  <Stop offset="1" stopColor="#2563eb" stopOpacity="1" />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="200" fill="url(#grad)" />
            </Svg>
            <Text
              style={{
                color: "white",
                fontSize: 28,
                fontWeight: "800",
                paddingHorizontal: 16,
                paddingBottom: 18,
                textShadowColor: "rgba(0,0,0,0.35)",
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 3,
              }}
            >
              {gym?.name ?? "Mi Gimnasio"}
            </Text>
          </View>
        )}
      </View>

      {/* Botones de acción */}
      {gym?.phone && (
        <View
          style={{
            flexDirection: "row",
            gap: 12,
            marginTop: 16,
            paddingHorizontal: 20,
          }}
        >
          <ActionBtn
            style={{ flex: 1 }}
            icon="call-outline"
            text="Llamar"
            onPress={() => Linking.openURL(`tel:${gym.phone}`)}
          />
          <ActionBtn
            style={{ flex: 1 }}
            icon="logo-whatsapp"
            text="WhatsApp"
            onPress={() =>
              Linking.openURL(`https://wa.me/${gym.phone.replace(/\s+/g, "")}`)
            }
          />
        </View>
      )}

      {/* Información en texto limpio */}
      <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
        <Text
          style={{
            color: "#e5e7eb",
            fontSize: 20,
            fontWeight: "700",
            marginBottom: 12,
          }}
        >
          Información
        </Text>

        {/* Descripción sin icono */}
        {gym?.description && (
          <Text
            style={{
              color: "#d1d5db",
              fontSize: 16,
              lineHeight: 22,
              marginBottom: 14,
            }}
          >
            {gym.description}
          </Text>
        )}

        {/* Ubicación con icono (clicable, abre Maps) */}
        {gym?.location && (
          <InfoRowIcon
            icon="location-outline"
            label="Ubicación"
            value={gym.location}
            onPress={() => openMaps(gym.location)}
            clickable
          />
        )}

        {/* Web con icono (clicable, abre navegador) */}
        {gym?.website && (
          <InfoRowIcon
            icon="globe-outline"
            label="Web"
            value={gym.website}
            onPress={() => Linking.openURL(ensureHttp(gym.website))}
            clickable
          />
        )}
      </View>
      
       {/* Foro */}
      <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
        <Text
          style={{
            color: "#e5e7eb",
            fontSize: 20,
            fontWeight: "700",
            marginBottom: 12,
          }}
        >
          Foro
        </Text>
        {sections.map((sec) => (
          <TouchableOpacity
            key={sec.id}
            onPress={async () => {
              const { error, count } = await supabase
                .from("forum_articles")
                .select("id, title", { count: "exact", head: true })
                .eq("section_id", sec.id);
              if (!error && count && count > 0) {
                router.push(
                  `/owner/forum/${sec.id}?title=${encodeURIComponent(sec.title)}`
                );
              }
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#111827",
              borderRadius: 12,
              padding: 16,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: "#1f2937",
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name="folder-open-outline"
              size={20}
              color="#60a5fa"
              style={{ marginRight: 12 }}
            />
            <Text style={{ color: "#e5e7eb", fontSize: 16 }}>{sec.title}</Text>
          </TouchableOpacity>
        ))}
        {sections.length === 0 && (
          <Text style={{ color: "#9ca3af", fontSize: 14 }}>
            Sin secciones disponibles
          </Text>
        )}
      </View>


      {/* Logout arriba a la derecha */}
      <TouchableOpacity
        onPress={logout}
        style={{
          position: "absolute",
          top: 60,
          right: 20,
          backgroundColor: "rgba(17,24,39,0.7)",
          borderRadius: 20,
          padding: 8,
        }}
      >
        <Ionicons name="log-out-outline" size={22} color="#fff" />
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ---------- UI helpers ---------- */
function InfoRowIcon({
  icon,
  label,
  value,
  onPress,
  clickable,
}: {
  icon: any;
  label: string;
  value: string;
  onPress?: () => void;
  clickable?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={clickable ? 0.7 : 1}
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
      }}
    >
      <Ionicons
        name={icon}
        size={20}
        color="#60a5fa"
        style={{ marginRight: 8 }}
      />
      <Text style={{ color: "#e5e7eb", fontSize: 16 }}>
        <Text style={{ fontWeight: "700", color: "#e5e7eb" }}>
          {label}:
        </Text>{" "}
        <Text style={{ color: clickable ? "#93c5fd" : "#d1d5db" }}>
          {value}
        </Text>
      </Text>
    </TouchableOpacity>
  );
}
function ActionBtn({
  icon,
  text,
  onPress,
  style,
}: {
  icon: any;
  text: string;
  onPress?: () => void;
  style?: any;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#111827",
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 18,
          borderWidth: 1,
          borderColor: "#1f2937",
          minHeight: 52,
        },
        style,
      ]}
      activeOpacity={0.8}
    >
      <Ionicons name={icon} size={18} color="#60a5fa" style={{ marginRight: 8 }} />
      <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>{text}</Text>
    </TouchableOpacity>
  );
}
