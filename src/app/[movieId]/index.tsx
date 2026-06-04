import { Platform, StyleSheet, FlatList } from 'react-native';
import { useEffect, useState } from 'react';
import { useParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/store/AuthContext';
import { getMovieDetails } from '@/services/jellyfinService';

export default function MovieDetailsScreen() {
  const { movieId } = useParams<{ movieId: string }>();
  const { user, loading: authLoading, error: authError } = useAuth();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      if (!user || !movieId) return;
      
      setLoading(true);
      setError(null);
      try {
        const movieData = await getMovieDetails(movieId);
        setMovie(movieData);
      } catch (err) {
        setError('Failed to load movie details: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [user, movieId]);

  if (authLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.safeArea}>
          <ThemedView style={styles.heroSection}>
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
          <ThemedView style={styles.heroSection}>
            <ThemedText type="title" style={styles.title}>
              Please log in
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  }

  if (!movie) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.safeArea}>
          <ThemedView style={styles.heroSection}>
            <ThemedText type="title" style={styles.title}>
              Loading movie details...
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
        {!error && movie && (
          <>
            {movie.PrimaryImageTag && (
              <ThemedView style={styles.posterContainer}>
                {/* In a real app, we'd construct the image URL from the server */}
                <ThemedText type="small" style={styles.posterPlaceholder}>
                  Poster
                </ThemedText>
              </ThemedView>
            )}
            <ThemedText type="title" style={styles.movieTitle}>
              {movie.Name}
            </ThemedText>
            {movie.ProductionYear && (
              <ThemedText type="small" style={styles.movieYear}>
                {movie.ProductionYear}
              </ThemedText>
            )}
            {movie.Overview && (
              <ThemedView style={styles.overviewContainer}>
                <ThemedText type="smallBold" style={styles.overviewTitle}>
                  Overview
                </ThemedText>
                <ThemedText type="small" style={styles.overviewText}>
                  {movie.Overview}
                </ThemedText>
              </ThemedView>
            )}
            {movie.Genres && movie.Genres.length > 0 && (
              <ThemedView style={styles.genresContainer}>
                <ThemedText type="smallBold" style={styles.genresTitle}>
                  Genres
                </ThemedText>
                <ThemedText type="small" style={styles.genresText}>
                  {movie.Genres.map(g => g.Name).join(', ')}
                </ThemedText>
              </ThemedView>
            )}
            {movie.RuntimeTicks && (
              <ThemedView style={styles.runtimeContainer}>
                <ThemedText type="smallBold" style={styles.runtimeTitle}>
                  Runtime
                </ThemedText>
                <ThemedText type="small" style={styles.runtimeText}>
                  {Math.floor(movie.RuntimeTicks / 600000000)} min
                </ThemedText>
              </ThemedView>
            )}
            {movie.CommunityRating && (
              <ThemedView style={styles.ratingContainer}>
                <ThemedText type="smallBold" style={styles.ratingTitle}>
                  Rating
                </ThemedText>
                <ThemedText type="small" style={styles.ratingText}>
                  {movie.CommunityRating.toFixed(1)}/10
                </ThemedText>
              </ThemedView>
            )}
            {movie.OfficialRating && (
              <ThemedView style={styles.ratingContainer}>
                <ThemedText type="smallBold" style={styles.ratingTitle}>
                  Official Rating
                </ThemedText>
                <ThemedText type="small" style={styles.ratingText}>
                  {movie.OfficialRating}
                </ThemedText>
              </ThemedView>
            )}
            {movie.Studios && movie.Studios.length > 0 && (
              <ThemedView style={styles.studiosContainer}>
                <ThemedText type="smallBold" style={styles.studiosTitle}>
                  Studios
                </ThemedText>
                <ThemedText type="small" style={styles.studiosText}>
                  {movie.Studios.map(s => s.Name).join(', ')}
                </ThemedText>
              </ThemedView>
            )}
            {movie.People && movie.People.length > 0 && (
              <ThemedView style={styles.peopleContainer}>
                <ThemedText type="smallBold" style={styles.peopleTitle}>
                  Cast & Crew
                </ThemedText>
                <FlatList
                  data={movie.People.slice(0, 10)} // Limit to first 10 people
                  keyExtractor={(item) => item.Id.toString()}
                  renderItem={({ item }) => (
                    <ThemedView style={styles.personItem}>
                      <ThemedText type="small" style={styles.personName}>
                        {item.Name}
                      </ThemedText>
                      {item.Type && (
                        <ThemedText type="small" style={styles.personType}>
                          ({item.Type})
                        </ThemedText>
                      )}
                    </ThemedView>
                  )}
                  contentContainerStyle={styles.peopleList}
                />
              </ThemedView>
            )}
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
  posterContainer: {
    width: 150,
    height: 225,
    backgroundColor: '#f0f0f0',
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.three,
  },
  posterPlaceholder: {
    color: '#666',
    fontStyle: 'italic',
  },
  movieTitle: {
    fontWeight: '600',
    textAlign: 'center',
    marginVertical: Spacing.two,
    fontSize: 24,
  },
  movieYear: {
    color: '#666',
    textAlign: 'center',
    marginBottom: Spacing.two,
  },
  overviewContainer: {
    marginVertical: Spacing.three,
    alignSelf: 'stretch',
  },
  overviewTitle: {
    fontWeight: '600',
    marginBottom: Spacing.half,
  },
  overviewText: {
    textAlign: 'center',
    lineHeight: 20,
  },
  genresContainer: {
    marginVertical: Spacing.three,
    alignSelf: 'stretch',
  },
  genresTitle: {
    fontWeight: '600',
    marginBottom: Spacing.half,
  },
  genresText: {
    textAlign: 'center',
  },
  runtimeContainer: {
    marginVertical: Spacing.three,
    alignSelf: 'stretch',
  },
  runtimeTitle: {
    fontWeight: '600',
    marginBottom: Spacing.half,
  },
  runtimeText: {
    textAlign: 'center',
  },
  ratingContainer: {
    marginVertical: Spacing.three,
    alignSelf: 'stretch',
  },
  ratingTitle: {
    fontWeight: '600',
    marginBottom: Spacing.half,
  },
  ratingText: {
    textAlign: 'center',
    fontWeight: 'bold',
  },
  studiosContainer: {
    marginVertical: Spacing.three,
    alignSelf: 'stretch',
  },
  studiosTitle: {
    fontWeight: '600',
    marginBottom: Spacing.half,
  },
  studiosText: {
    textAlign: 'center',
  },
  peopleContainer: {
    marginVertical: Spacing.three,
    alignSelf: 'stretch',
  },
  peopleTitle: {
    fontWeight: '600',
    marginBottom: Spacing.half,
  },
  peopleList: {
    paddingHorizontal: Spacing.two,
  },
  personItem: {
    paddingVertical: Spacing.half,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  personName: {
    fontWeight: '500',
  },
  personType: {
    color: '#666',
    fontSize: 12,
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