import * as Device from 'expo-device';
import { Platform, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';

import { AnimatedIcon } from '@/components/animated-icon';
import { HintRow } from '@/components/hint-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/store/AuthContext';
import { getMovieLibrary } from '@/services/jellyfinService';

function getDevMenuHint() {
  if (Platform.OS === 'web') {
    return <ThemedText type="small">use browser devtools</ThemedText>;
  }
  if (Device.isDevice) {
    return (
      <ThemedText type="small">
        shake device or press <ThemedText type="code">m</ThemedText> in terminal
      </ThemedText>
    );
  }
  const shortcut = Platform.OS === 'android' ? 'cmd+m (or ctrl+m)' : 'cmd+d';
  return (
    <ThemedText type="small">
      press <ThemedText type="code">{shortcut}</ThemedText>
    </ThemedText>
  );
}

export default function HomeScreen() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMovies = async () => {
      if (!user) return;
      
      setLoading(true);
      setError(null);
      try {
        const movieData = await getMovieLibrary();
        setMovies(movieData.Items || []);
      } catch (err) {
        setError('Failed to load movies: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [user]);

  if (authLoading) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedView style={styles.heroSection}>
            <AnimatedIcon />
            <ThemedText type="title" style={styles.title}>
              Welcome to&nbsp;Movie App
            </ThemedText>
          </ThemedView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  if (!user) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedView style={styles.heroSection}>
            <AnimatedIcon />
            <ThemedText type="title" style={styles.title}>
              Please log in to view movies
            </ThemedText>
          </ThemedView>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {error && (
          <ThemedView type="backgroundElement" style={styles.errorContainer}>
            <ThemedText type="small" style={styles.errorText}>
              {error}
            </ThemedText>
          </ThemedView>
        )}
        {loading && !movies.length && (
          <ThemedView style={styles.heroSection}>
            <AnimatedIcon />
            <ThemedText type="title" style={styles.title}>
              Loading movies...
            </ThemedText>
          </ThemedView>
        )}
        {!loading && movies.length === 0 && (
          <ThemedView style={styles.heroSection}>
            <AnimatedIcon />
            <ThemedText type="title" style={styles.title}>
              No movies found
            </ThemedText>
          </ThemedView>
        )}
        {!loading && movies.length > 0 && (
          <FlatList
            data={movies}
            keyExtractor={(item) => item.Id.toString()}
            renderItem={({ item }) => (
              <ThemedView style={styles.movieCard}>
                {item.PrimaryImageTag && (
                  <ThemedView style={styles.posterContainer}>
                    {/* In a real app, we'd construct the image URL from the server */}
                    <ThemedText type="small" style={styles.posterPlaceholder}>
                      Poster
                    </ThemedText>
                  </ThemedView>
                )}
                <ThemedText type="smallBold" style={styles.movieTitle}>
                  {item.Name}
                </ThemedText>
                {item.ProductionYear && (
                  <ThemedText type="small" style={styles.movieYear}>
                    {item.ProductionYear}
                  </ThemedText>
                )}
              </ThemedView>
            )}
            contentContainerStyle={styles.movieList}
          />
        )}
        {Platform.OS === 'web' && <WebBadge />}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  heroSection: {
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
  movieList: {
    padding: Spacing.two,
    gap: Spacing.three,
  },
  movieCard: {
    backgroundColor: '#fff',
    borderRadius: Spacing.three,
    padding: Spacing.two,
    width: 120,
    alignItems: 'center',
  },
  posterContainer: {
    width: 100,
    height: 150,
    backgroundColor: '#f0f0f0',
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  posterPlaceholder: {
    color: '#666',
    fontStyle: 'italic',
  },
  movieTitle: {
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.half,
  },
  movieYear: {
    color: '#666',
    textAlign: 'center',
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
