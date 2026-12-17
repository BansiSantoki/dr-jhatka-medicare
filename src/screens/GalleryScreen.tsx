import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Modal,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import { WebView } from 'react-native-webview';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { BackendGalleryItem, contentApi } from '../services/contentApi';
import { formatDdMmmYyyy } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'Gallery'>;

type GalleryFilter = 'all' | 'photo' | 'video';

export function extractYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/i,
  ];
  for (const re of patterns) {
    const match = url.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function getGalleryThumbnailUrl(item: BackendGalleryItem): string | null {
  if (item.type === 'video') {
    const ytId = extractYouTubeVideoId(item.resolvedUrl || item.url);
    return ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null;
  }
  return item.resolvedUrl || item.url;
}

export const GalleryScreen: React.FC<Props> = ({ navigation, route }) => {
  const initialItemId = route.params?.initialItemId;
  const { width: screenWidth } = useWindowDimensions();
  const { showToast } = useApp();

  const [items, setItems] = useState<BackendGalleryItem[]>([]);
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState<BackendGalleryItem | null>(null);
  const [mediaLoading, setMediaLoading] = useState(false);

  const loadGallery = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      }
      try {
        const list = await contentApi.getGallery();
        setItems(list);
      } catch {
        showToast('Could not load gallery items right now.', {
          backgroundColor: AppColors.error,
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    let active = true;
    contentApi
      .getGallery()
      .then((list) => {
        if (!active) return;
        setItems(list);
        setLoading(false);
        if (initialItemId) {
          const found = list.find((it) => it._id === initialItemId);
          if (found) {
            setSelectedItem(found);
          }
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialItemId]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((it) => (it.type || '').toLowerCase() === filter);
  }, [filter, items]);

  const cardWidth = Math.floor((screenWidth - 44) / 2);

  const openMediaItem = (item: BackendGalleryItem) => {
    setMediaLoading(true);
    setSelectedItem(item);
    void contentApi
      .getGalleryItem(item._id)
      .then((fresh) => {
        if (fresh) setSelectedItem(fresh);
      })
      .catch(() => {});
  };

  const openExternal = async (url?: string) => {
    if (!url) return;
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      Linking.openURL(url).catch(() =>
        showToast('Could not open media URL.', { backgroundColor: AppColors.error })
      );
    }
  };

  const shareMedia = async (item: BackendGalleryItem) => {
    try {
      await Share.share({
        title: item.title || 'Dr Jhatka Medicare Gallery',
        message: `${item.title || 'Dr Jhatka Medicare Care Gallery'}\n${item.resolvedUrl}`,
        url: item.resolvedUrl,
      });
    } catch {
      // ignore dismissed dialog
    }
  };

  const selectedYtId = selectedItem ? extractYouTubeVideoId(selectedItem.resolvedUrl) : null;
  const selectedEmbedUrl = selectedYtId
    ? `https://www.youtube.com/embed/${selectedYtId}?autoplay=1&rel=0`
    : selectedItem?.resolvedUrl;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Clinic & Care Gallery</Text>
        <TouchableOpacity
          onPress={() => void loadGallery(true)}
          disabled={refreshing}
          style={styles.refreshBtn}
        >
          <MaterialIcons name="refresh" size={22} color={AppColors.primaryDark} />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {(
          [
            { key: 'all', label: `All (${items.length})` },
            {
              key: 'photo',
              label: `Photos (${items.filter((i) => i.type === 'photo').length})`,
            },
            {
              key: 'video',
              label: `Videos (${items.filter((i) => i.type === 'video').length})`,
            },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={AppColors.primaryDark} />
          <Text style={styles.centerText}>Loading clinic photos & videos...</Text>
        </View>
      ) : filteredItems.length === 0 ? (
        <View style={styles.centerBox}>
          <MaterialIcons name="photo-library" size={44} color={AppColors.textLight} />
          <Text style={styles.emptyTitle}>No gallery items found</Text>
          <Text style={styles.centerText}>
            Clinic photos and patient care highlights will appear here once published.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          numColumns={2}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.gridRow}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadGallery(true)}
              colors={[AppColors.primaryDark]}
              tintColor={AppColors.primaryDark}
            />
          }
          renderItem={({ item }) => {
            const thumb = getGalleryThumbnailUrl(item);
            const isVideo = item.type === 'video';
            return (
              <TouchableOpacity
                activeOpacity={0.86}
                onPress={() => openMediaItem(item)}
                style={[styles.card, { width: cardWidth }]}
              >
                <View style={styles.mediaBox}>
                  {thumb ? (
                    <Image source={{ uri: thumb }} style={styles.mediaImg} resizeMode="cover" />
                  ) : (
                    <View style={styles.videoPlaceholder}>
                      <MaterialIcons name="videocam" size={34} color="#FFFFFF" />
                    </View>
                  )}
                  <View style={[styles.typeBadge, isVideo && styles.videoBadge]}>
                    <MaterialIcons
                      name={isVideo ? 'play-arrow' : 'photo-camera'}
                      size={12}
                      color="#FFFFFF"
                    />
                    <Text style={styles.typeBadgeText}>{isVideo ? 'Video' : 'Photo'}</Text>
                  </View>
                  {isVideo && (
                    <View style={styles.playOverlay}>
                      <MaterialIcons name="play-circle-filled" size={42} color="rgba(255,255,255,0.92)" />
                    </View>
                  )}
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.title?.trim() || (isVideo ? 'Patient Care Video' : 'Clinic Care Photo')}
                  </Text>
                  <Text style={styles.cardDate}>
                    {item.createdAt ? formatDdMmmYyyy(item.createdAt) : 'Recent'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {/* Lightbox / Video Viewer Modal */}
      <Modal
        visible={selectedItem !== null}
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        <SafeAreaView style={styles.viewerRoot}>
          <View style={styles.viewerHeader}>
            <TouchableOpacity onPress={() => setSelectedItem(null)} style={styles.viewerBtn}>
              <MaterialIcons name="close" size={24} color={AppColors.textDark} />
            </TouchableOpacity>
            <View style={{ flex: 1, marginHorizontal: 10 }}>
              <Text style={styles.viewerTitle} numberOfLines={1}>
                {selectedItem?.title?.trim() ||
                  (selectedItem?.type === 'video' ? 'Care Video' : 'Clinic Photo')}
              </Text>
              {selectedItem?.createdAt ? (
                <Text style={styles.viewerSub}>
                  {formatDdMmmYyyy(selectedItem.createdAt)}
                </Text>
              ) : null}
            </View>
            {selectedItem && (
              <TouchableOpacity onPress={() => void shareMedia(selectedItem)} style={styles.viewerBtn}>
                <MaterialIcons name="share" size={21} color={AppColors.primaryDark} />
              </TouchableOpacity>
            )}
            {selectedItem && (
              <TouchableOpacity
                onPress={() => void openExternal(selectedItem.resolvedUrl)}
                style={styles.viewerBtn}
              >
                <MaterialIcons name="open-in-new" size={21} color={AppColors.primaryDark} />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.viewerBody}>
            {selectedItem?.type === 'video' && selectedEmbedUrl ? (
              <WebView
                source={{ uri: selectedEmbedUrl }}
                style={{ flex: 1, backgroundColor: '#000000' }}
                allowsFullscreenVideo
                mediaPlaybackRequiresUserAction={false}
                onLoadStart={() => setMediaLoading(true)}
                onLoadEnd={() => setMediaLoading(false)}
              />
            ) : selectedItem ? (
              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.viewerImgScroll}
                maximumZoomScale={3}
                minimumZoomScale={1}
                centerContent
              >
                <Image
                  source={{ uri: selectedItem.resolvedUrl }}
                  style={styles.viewerImage}
                  resizeMode="contain"
                  onLoadStart={() => setMediaLoading(true)}
                  onLoadEnd={() => setMediaLoading(false)}
                />
              </ScrollView>
            ) : null}

            {mediaLoading && (
              <View style={styles.loaderOverlay} pointerEvents="none">
                <ActivityIndicator size="large" color="#FFFFFF" />
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  refreshBtn: { padding: 6 },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  filterChip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.inputBg,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  filterChipActive: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  filterText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textDark },
  filterTextActive: { color: '#FFFFFF' },
  gridContent: { paddingHorizontal: 16, paddingBottom: 24 },
  gridRow: { justifyContent: 'space-between', marginBottom: 12 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    overflow: 'hidden',
  },
  mediaBox: {
    position: 'relative',
    width: '100%',
    height: 132,
    backgroundColor: AppColors.mintBackground,
  },
  mediaImg: { width: '100%', height: '100%' },
  videoPlaceholder: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(0, 104, 55, 0.88)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  videoBadge: { backgroundColor: 'rgba(220, 38, 38, 0.9)' },
  typeBadgeText: { fontFamily: FontFamily.bold, fontSize: 10, color: '#FFFFFF' },
  playOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  cardBody: { padding: 10 },
  cardTitle: { fontFamily: FontFamily.bold, fontSize: 12.5, color: AppColors.textDark },
  cardDate: { fontFamily: FontFamily.regular, fontSize: 10.5, color: AppColors.textMedium, marginTop: 4 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textDark, marginTop: 10 },
  centerText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 8,
  },
  viewerRoot: { flex: 1, backgroundColor: '#0F172A' },
  viewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  viewerBtn: { padding: 6 },
  viewerTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark },
  viewerSub: { fontFamily: FontFamily.regular, fontSize: 11.5, color: AppColors.textMedium },
  viewerBody: { flex: 1, backgroundColor: '#0F172A' },
  viewerImgScroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 12 },
  viewerImage: { width: '100%', height: '100%', minHeight: 420 },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
  },
});
