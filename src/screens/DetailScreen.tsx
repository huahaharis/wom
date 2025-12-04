import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from "react-native";
import axiosClient from "../api/axiosClient";

// ------------ Helpers ------------
function mapIngredients(meal: any) {
  const result = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim() !== "") {
      result.push({ ingredient: ing, measure: measure?.trim() || "" });
    }
  }
  return result;
}

function mapSteps(meal: any) {
  if (!meal.strInstructions) return [];

  let text = meal.strInstructions.trim();

  text = text.replace(/\r\n/g, "\n").replace(/\n+/g, "\n\n");

  if (/^\s*1[\.\)]?\s+/m.test(text)) {
    const parts = text
      .split(/(?:^|\s)(\d+)[\.\)]?\s+/g)
      .filter((p: any) => p.trim() !== "")
      .filter((p: any) => !/^\d+$/.test(p));
    return parts
  }

  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p: any) => p.trim())
    .filter((p: any) => p.length > 0);
    
  if (paragraphs.length > 1) {
    return paragraphs.map((p: any, i: any) => `${i + 1}. ${p}`);
  }

  const sentences = text
    .split(/\.\s+/)
    .map((s: any) => s.trim())
    .filter((s: any) => s.length > 0);
  
  return sentences.map((s: any, i: any) => `${i + 1}. ${s}`);
}

export default function DetailScreen({ route, navigation }: any) {
  const { id } = route.params;

  const [data, setData] = useState<any>(null);
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [steps, setSteps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    try {
      const res = await axiosClient.get(`/lookup.php?i=${id}`);
      const meal = res.data?.meals?.[0] ?? null;

      setData(meal);
      setIngredients(mapIngredients(meal));
      setSteps(mapSteps(meal));
    } catch (err) {
      console.log("Error loading detail:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <ScrollView style={styles.screen}>
        <View style={styles.breadcrumbContainer}>
          <Text style={styles.breadcrumbText}>Loading...</Text>
        </View>

        <View style={styles.contentWrapper}>
          <View style={styles.skeletonImage} />
          <View style={styles.skeletonLineLarge} />
          <View style={styles.skeletonLineMedium} />
        </View>
      </ScrollView>
    );
  }

  if (!data) {
    return (
      <View style={styles.contentWrapper}>
        <Text>Data tidak ditemukan.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      {/* Breadcrumb */}
      <View style={styles.breadcrumbContainer}>
        <TouchableOpacity onPress={() => navigation.navigate("Home")}>
          <Text style={styles.breadcrumbLink}>Home</Text>
        </TouchableOpacity>

        <Text style={styles.breadcrumbDivider}>{">"}</Text>

        <Text style={styles.breadcrumbText}>{data.strCategory}</Text>

        <Text style={styles.breadcrumbDivider}>{">"}</Text>

        <Text style={styles.breadcrumbTitle} numberOfLines={1}>
          {data.strMeal}
        </Text>
      </View>

      <View style={styles.contentWrapper}>
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: data.strMealThumb }}
            style={styles.productImage}
            resizeMode="cover"
          />
        </View>

        <Text style={styles.mealTitle}>{data.strMeal}</Text>

        <View style={styles.badgeContainer}>
          <Text style={styles.badge}>{data.strCategory}</Text>
          <Text style={styles.badge}>{data.strArea}</Text>
        </View>

        <Text style={styles.sectionHeader}>Ingredients</Text>

        <View style={styles.card}>
          {ingredients.map((item, idx) => (
            <View key={idx} style={styles.ingredientRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.ingredientText}>
                {item.ingredient}
                <Text style={styles.measureText}> — {item.measure}</Text>
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionHeader}>Steps</Text>

        <View style={styles.card}>
          {steps.map((step, idx) => {
            const hasNumber = /^\s*\d+[\.\)]/.test(step);
            return (
              <View key={idx} style={styles.stepCard}>
                {!hasNumber && (
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{idx + 1}</Text>
                  </View>
                )}
                <Text style={styles.stepText}>{step}</Text>
              </View>
            )
          })}
        </View>

        {data.strYoutube ? (
          <>
            <Text style={styles.sectionHeader}>Tutorial</Text>
            <TouchableOpacity
              onPress={() => Linking.openURL(data.strYoutube)}
              style={styles.youtubeButton}
            >
              <Text style={styles.youtubeText}>Watch on YouTube 🎥</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  breadcrumbContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
  },
  breadcrumbLink: {
    color: "#6B7280",
    fontSize: 12,
  },
  breadcrumbDivider: {
    color: "#9CA3AF",
  },
  breadcrumbText: {
    color: "#6B7280",
    fontSize: 12,
    textTransform: "capitalize",
  },
  breadcrumbTitle: {
    color: "#374151",
    flexShrink: 1,
    fontSize: 12,
  },

  // Main content wrapper
  contentWrapper: {
    padding: 16,
    gap: 20,
  },

  // Meal Image
  imageWrapper: {
    overflow: "hidden",
    borderRadius: 14,
  },
  productImage: {
    width: "100%",
    height: 250,
  },

  mealTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },

  // Badges
  badgeContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: -10,
  },
  badge: {
    backgroundColor: "#FFE9D6",
    color: "#B45309",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    fontWeight: "600",
    fontSize: 12,
  },

  // Section title
  sectionHeader: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 10,
  },

  // Card-style wrapper
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
    marginTop: 6,
  },

  // Ingredients List
  ingredientRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  bullet: {
    fontSize: 18,
    marginRight: 8,
    color: "#F97316",
  },
  ingredientText: {
    fontSize: 16,
    color: "#374151",
  },
  measureText: {
    color: "#6B7280",
    fontSize: 14,
  },

  // Steps
  stepCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F97316",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  stepNumberText: {
    color: "white",
    fontWeight: "700",
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    color: "#4B5563",
    lineHeight: 22,
  },

  // YouTube button
  youtubeButton: {
    backgroundColor: "#DC2626",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  youtubeText: {
    color: "white",
    fontWeight: "700",
    fontSize: 16,
  },

  // Skeleton styles
  skeletonImage: {
    height: 200,
    backgroundColor: "#E5E7EB",
    borderRadius: 12,
  },
  skeletonLineLarge: {
    height: 20,
    backgroundColor: "#E5E7EB",
    width: "70%",
    marginTop: 16,
    borderRadius: 6,
  },
  skeletonLineMedium: {
    height: 16,
    backgroundColor: "#E5E7EB",
    width: "40%",
    marginTop: 10,
    borderRadius: 6,
  },
});
