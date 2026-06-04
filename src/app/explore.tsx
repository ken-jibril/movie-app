import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  useEffect,
  useSafeAreaInsets,
  useState,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { getMovieLibrary } from "@/services/jellyfinService";
import { useAuth } from "@/store/AuthContext";

export default function TabTwoScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();
  const { user, loading: authLoading, error: authError } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: Spacing.four,
    },
  });

  useEffect(() => {
    const fetchMovies = async () => {
      if (!user) return;

      setLoading(true);
      setError(null);
      try {
        const movieData = await getMovieLibrary();
        setMovies(movieData.Items || []);
      } catch (err) {
        setError("Failed to load movies: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [user]);

  if (authLoading) {
    return (
      <ScrollView
        style={[styles.scrollView, { backgroundColor: theme.background }]}
        contentInset={insets}
        contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
      >
        <ThemedView style={styles.container}>
          <ThemedView style={styles.titleContainer}>
            <ThemedText type="subtitle">Explore</ThemedText>
          </ThemedView>
        </ThemedView>
      </ScrollView>
    );
  }

  if (!user) {
    return (
      <ScrollView
        style={[styles.scrollView, { backgroundColor: theme.background }]}
        contentInset={insets}
        contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
      >
        <ThemedView style={styles.container}>
          <ThemedView style={styles.titleContainer}>
            <ThemedText type="subtitle">Explore</ThemedText>
            <ThemedText style={styles.centerText} themeColor="textSecondary">
              Please log in to explore movies
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentInset={insets}
      contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
    >
      <ThemedView style={styles.container}>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="subtitle">Explore</ThemedText>
          {error && (
            <ThemedView type="backgroundElement" style={styles.errorContainer}>
              <ThemedText type="small" style={styles.errorText}>
                {error}
              </ThemedText>
            </ThemedView>
          )}
          {loading && !movies.length && (
            <ThemedView style={styles.heroSection}>
              <ThemedText type="small" style={styles.centerText}>
                Loading movies...
              </ThemedText>
            </ThemedView>
          )}
          {!loading && movies.length === 0 && (
            <ThemedView style={styles.heroSection}>
              <ThemedText type="small" style={styles.centerText}>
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
                  {item.Genres && item.Genres.length > 0 && (
                    <ThemedText type="small" style={styles.movieGenres}>
                      {item.Genres.map((g) => g.Name).join(", ")}
                    </ThemedText>
                  )}
                </ThemedView>
              )}
              contentContainerStyle={styles.movieList}
            />
          )}
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  container: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
  },
  titleContainer: {
    gap: Spacing.three,
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },
  centerText: {
    textAlign: "center",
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
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  pressed: {
    opacity: 0.7,
  },
  linkButton: {
    flexDirection: "row",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
    justifyContent: "center",
    gap: Spacing.one,
    alignItems: "center",
  },
  sectionsWrapper: {
    gap: Spacing.five,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  collapsibleContent: {
    alignItems: "center",
  },
  imageTutorial: {
    width: "100%",
    aspectRatio: 296 / 171,
    borderRadius: Spacing.three,
    marginTop: Spacing.two,
  },
  imageReact: {
    width: 100,
    height: 100,
    alignSelf: "center",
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
  movieGenres: {
    color: '#666',
    textAlign: 'center',
    fontSize: 12,
  },
});
