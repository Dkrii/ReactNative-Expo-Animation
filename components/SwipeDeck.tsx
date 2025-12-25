import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SwipeableCard, { SwipeableCardRef } from './SwipeableCard';

export type Profile = {
  id: number;
  name: string;
  age: number;
  bio: string;
  imageUrl: string;
};

const { width, height } = Dimensions.get('window');

// Simple image API using Picsum (no API key required). Seeded for stable images.
const imageFor = (seed: string | number) => `https://picsum.photos/seed/${encodeURIComponent(String(seed))}/800/1000`;

const MOCK_CARDS: Profile[] = [
  { id: 1, name: 'Alex', age: 26, bio: 'Coffee lover • Trail runner • UX enthusiast', imageUrl: imageFor('alex') },
  { id: 2, name: 'Jamie', age: 24, bio: 'Photography • Travel • Minimalist design', imageUrl: imageFor('jamie') },
  { id: 3, name: 'Taylor', age: 28, bio: 'Books • Music • Weekend chef', imageUrl: imageFor('taylor') },
  { id: 4, name: 'Morgan', age: 25, bio: 'Art • Plants • Cozy vibes', imageUrl: imageFor('morgan') },
  { id: 5, name: 'Jordan', age: 27, bio: 'Yoga • Meditation • Nature lover', imageUrl: imageFor('jordan') },
  { id: 6, name: 'Casey', age: 23, bio: 'Gamer • Anime • Tech enthusiast', imageUrl: imageFor('casey') },
  { id: 7, name: 'Riley', age: 29, bio: 'Chef • Foodie • Wine connoisseur', imageUrl: imageFor('riley') },
  { id: 8, name: 'Avery', age: 26, bio: 'Fitness • CrossFit • Healthy living', imageUrl: imageFor('avery') },
];

const SwipeDeck = () => {
  const [index, setIndex] = useState(0);
  const topCardRef = useRef<SwipeableCardRef>(null);

  // Show at most 3 cards stacked (top, next, third)
  const visibleCards = useMemo(() => {
    const slice = MOCK_CARDS.slice(index, index + 3);
    // Reverse order so top card (stackPos 0) is rendered last and appears on top
    return slice.map((card, i) => ({ card, stackPos: i as 0 | 1 | 2 })).reverse();
  }, [index]);

  const handleSwipe = useCallback((direction: 'left' | 'right') => {
    // Advance to the next card when the top card is swiped out
    setIndex((prev) => {
      const newIndex = prev + 1;
      // Reset to beginning if we've gone through all cards
      if (newIndex >= MOCK_CARDS.length) {
        return 0;
      }
      return newIndex;
    });
  }, []);

  // Handle button press to swipe programmatically
  const handleButtonSwipe = useCallback((direction: 'left' | 'right') => {
    topCardRef.current?.swipeCard(direction);
  }, []);

  // Show message when no cards available
  if (visibleCards.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Discover</Text>
        </View>
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="cards-heart" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>No more cards!</Text>
          <Text style={styles.emptySubtext}>Check back later for more profiles</Text>
        </View>
        <View style={styles.footer}>
          <ActionButton 
            icon="close" 
            color="#EF4444" 
            label="Pass" 
            onPress={() => handleButtonSwipe('left')}
          />
          <ActionButton 
            icon="heart" 
            color="#10B981" 
            label="Like" 
            onPress={() => handleButtonSwipe('right')}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover</Text>
      </View>

      {/* Cards Stack Container */}
      <View style={styles.deckContainer}>
        {visibleCards.map(({ card, stackPos }) => (
          <SwipeableCard
            key={card.id}
            ref={stackPos === 0 ? topCardRef : null}
            card={card}
            isTop={stackPos === 0}
            indexInStack={stackPos}
            onSwipe={handleSwipe}
          />
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <ActionButton 
          icon="close" 
          color="#EF4444" 
          label="Pass" 
          onPress={() => handleButtonSwipe('left')}
        />
        <ActionButton 
          icon="heart" 
          color="#10B981" 
          label="Like" 
          onPress={() => handleButtonSwipe('right')}
        />
      </View>
    </SafeAreaView>
  );
};

export default SwipeDeck;

// Action Button Component
interface ActionButtonProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
  label: string;
  onPress?: () => void;
}

const ActionButton: React.FC<ActionButtonProps> = ({ icon, color, label, onPress }) => {
  return (
    <TouchableOpacity 
      style={styles.actionButtonWrapper}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.actionButton, { borderColor: color }]}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.actionButtonLabel}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: Math.min(width * 0.08, 32),
    fontWeight: '700',
    color: '#111827',
  },
  deckContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    width: '100%',
    minHeight: height * 0.6,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: Math.max(12, height * 0.02),
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  actionButtonWrapper: {
    alignItems: 'center',
    flex: 1,
    maxWidth: 100,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 6,
  },
  actionButtonLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
});
