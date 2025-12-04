import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";

interface MealItemProps {
  item: any;
  onPress?: () => void;
}

export default function MealItem({ item, onPress }: MealItemProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        backgroundColor: "white",
        marginHorizontal: 12,
        marginVertical: 6,
        borderRadius: 10,
        elevation: 2,
      }}
    >
      {/* Thumbnail */}
      <Image
        source={{ uri: item.strMealThumb }}
        style={{
          width: 80,
          height: 80,
          borderRadius: 10,
          marginRight: 12,
        }}
      />

      {/* Text Info */}
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: "700", fontSize: 16 }} numberOfLines={1}>
          {item.strMeal}
        </Text>

        {item.strCategory ? (
          <Text style={{ color: "#777", fontSize: 13, marginTop: 3 }}>
            Category: {item.strCategory}
          </Text>
        ) : null}

        {item.strArea ? (
          <Text style={{ color: "#777", fontSize: 13, marginTop: 3 }}>
            Origin: {item.strArea}
          </Text>
        ) : null}

        {/* Add more info if available */}
        {item.strTags ? (
          <Text
            style={{
              color: "#999",
              fontStyle: "italic",
              fontSize: 12,
              marginTop: 4,
            }}
            numberOfLines={1}
          >
            Tags: {item.strTags}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}
