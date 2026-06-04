import { Platform, StyleSheet, View } from 'react-native';
import { useEffect, useState } from 'react';
import { useParams } from 'expo-router';
import { Video } from 'expo-av';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/store/AuthContext';
import { getMovieStreamUrl } from '@/services/jellyfinService';

export default function MoviePlayerScreen() {
  const { movieId } = useParams<{ movieId: string }>();
  const { user, loading: authLoading, error: authError } = useAuth();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const loadVideo = async () => {
      if (!user || !movieId) return;
      
      setLoading(true);
      setError(null);
      try {
        const streamUrl = await getMovieStreamUrl(movieId);
        // In a real app, we'd create an object URL from the stream
        // For now, we'll use a placeholder
        const videoObject = {
          uri: 'https://example.com/video.mp4', // Placeholder
          headers: {}, // Would include auth headers in real app
        };
        setVideo(videoObject);
      } catch (err) {
        setError('Failed to load movie stream: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [user, movieId]);

  const onPlaybackStatusUpdate = (playbackStatus) => {
    setPosition(playbackStatus.positionMillis ?? 0);
    setDuration(playbackStatus.durationMillis ?? 0);
    setIsPlaying(playbackStatus.isPlaying ?? false);
    
    if (playbackStatus.didJustFinish) {
      setIsPlaying(false);
    }
  };

  const togglePlay = async () => {
    if (!video) return;
    
    if (isPlaying) {
      await video.pauseAsync();
    } else {
      await video.playAsync();
    }
  };

  if (authLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.safeArea}>
          <ThemedView style={styles.playerContainer}>
            <ThemedText type="title" style={styles.title}>
              Loading...
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  }

  if (!user) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.safeArea}>
          <ThemedView style={styles.playerContainer}>
            <ThemedText type="title" style={styles.title}>
              Please log in
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  }

  if (!video) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.safeArea}>
          <ThemedView style={styles.playerContainer}>
            <ThemedText type="title" style={styles.title}>
              Loading movie...
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.safeArea}>
        {error && (
          <ThemedView type="backgroundElement" style={styles.errorContainer}>
            <ThemedText type="small" style={styles.errorText}>
              {error}
            </ThemedText>
          </ThemedView>
        )}
        {!error && video && (
          <>
            <View style={styles.videoContainer}>
              <Video
                source={video}
                rate={1.0}
                volume={1.0}
                isMuted={false}
                resizeMode="contain"
                isLooping={false}
                useNativeControls={false}
                style={StyleSheet.absoluteFillObject}
                onPlaybackStatusUpdate={onPlaybackStatusUpdate}
              />
            </View>
            <ThemedView style={styles.controlsContainer}>
              <ThemedView style={styles.progressContainer}>
                <ThemedText type="small" style={styles.timeText}>
                  {Math.floor(position / 1000)}:{String(Math.floor((position % 60000) / 1000)).padStart(2, '0')}
                </ThemedText>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: duration > 0 ? (position / duration) * 100 : 0 }]} />
                </View>
                <ThemedText type="small" style={styles.timeText}>
                  {Math.floor(duration / 1000)}:{String(Math.floor((duration % 60000) / 1000)).padStart(2, '0')}
                </ThemedText>
              </ThemedView>
              <ThemedView style={styles.buttonContainer}>
                <ThemedView 
                  style={[styles.controlButton, isPlaying ? styles.pauseButton : styles.playButton]}
                  onPress={togglePlay}
                >
                  {isPlaying ? '❚❚' : '▶'}
                </ThemedView>
              </ThemedView>
            </ThemedView>
          </>
        )}
        {Platform.OS === 'web' && <WebBadge />}
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  playerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  title: {
    textAlign: 'center',
  },
  errorContainer: {
    marginVertical: Spacing.three,
    padding: Spacing.two,
    borderRadius: Spacing.two,
    alignSelf: 'stretch',
  },
  errorText: {
    color: '#ff6b6b',
    textAlign: 'center',
  },
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: Spacing.three,
    flexDirection: 'column',
    gap: Spacing.two,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    color: '#fff',
    fontSize: 14,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
    flex: 1,
    marginHorizontal: Spacing.two,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.one,
  },
  playButton: {
    backgroundColor: '#4CAF50',
  },
  pauseButton: {
    backgroundColor: '#f44336',
  },
  code: {
    textTransform: 'uppercase',
  },
  stepContainer: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
  },
});