import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import type { Profile } from './SwipeDeck';

const { width, height } = Dimensions.get('window');
const SWIPE_LIMIT = width * 0.25; // threshold to consider it a swipe
const CARD_WIDTH = Math.min(width - 40, 340);
const CARD_HEIGHT = height * 0.55; // responsive height based on screen

type Props = {
    card: Profile;
    isTop: boolean; // only top card is interactive
    indexInStack: 0 | 1 | 2; // where the card sits visually
    onSwipe: (direction: 'left' | 'right') => void;
};

export interface SwipeableCardRef {
    swipeCard: (direction: 'left' | 'right') => void;
}

const initialScaleFor = (pos: number) => (pos === 0 ? 1 : pos === 1 ? 0.97 : 0.94);
const initialOffsetFor = (pos: number) => (pos === 0 ? 0 : pos === 1 ? 12 : 24);

const SwipeableCard = forwardRef<SwipeableCardRef, Props>(({ card, isTop, indexInStack, onSwipe }, ref) => {
    // Safety check: if card is undefined, return null
    if (!card) {
        return null;
    }

    // Shared values power the smooth animations
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const scale = useSharedValue(initialScaleFor(indexInStack));
    const offsetY = useSharedValue(initialOffsetFor(indexInStack));

    // When a non-top card becomes top, animate it to full size and position
    useEffect(() => {
        if (isTop) {
            scale.value = withTiming(1, { duration: 240 });
            offsetY.value = withTiming(0, { duration: 240 });
        }
    }, [isTop]);

    // Expose swipeCard method via ref
    useImperativeHandle(ref, () => ({
        swipeCard: (direction: 'left' | 'right') => {
            const toX = direction === 'right' ? width + 80 : -width - 80;
            translateX.value = withTiming(toX, { duration: 300 }, (finished) => {
                if (finished) {
                    runOnJS(onSwipe)(direction);
                    translateX.value = 0;
                    translateY.value = 0;
                }
            });
        }
    }));

    // Pan gesture for dragging the top card
    const panGesture = Gesture.Pan()
        .enabled(isTop)
        .onUpdate((event) => {
            translateX.value = event.translationX;
            translateY.value = event.translationY;
        })
        .onEnd(() => {
            const dir: 'left' | 'right' = translateX.value < 0 ? 'left' : 'right';
            if (Math.abs(translateX.value) > SWIPE_LIMIT) {
                // Animate out off-screen, then notify JS to advance the deck
                const toX = dir === 'right' ? width + 80 : -width - 80;
                translateX.value = withTiming(toX, { duration: 220 }, (finished) => {
                    if (finished) {
                        // Inform React state on the JS thread
                        runOnJS(onSwipe)(dir);
                        // Reset for potential reuse (not visible after state advances)
                        translateX.value = 0;
                        translateY.value = 0;
                    }
                });
            } else {
                // Not far enough: snap back to center
                translateX.value = withSpring(0);
                translateY.value = withSpring(0);
            }
        });

    // Style that follows the finger and adds a subtle rotation
    const animatedStyle = useAnimatedStyle(() => {
        const rotate = interpolate(translateX.value, [-width, 0, width], [-10, 0, 10]);
        // Higher zIndex for top card (stackPos 0), lower for cards below
        const zIndex = indexInStack === 0 ? 100 : indexInStack === 1 ? 50 : 25;
        return {
            transform: [
                { translateX: translateX.value },
                { translateY: translateY.value },
                { translateY: offsetY.value },
                { scale: scale.value },
                { rotate: `${rotate}deg` },
            ],
            zIndex,
        };
    });

    // Animated overlay for LIKE (right swipe)
    const likeOverlayStyle = useAnimatedStyle(() => {
        const opacity = interpolate(translateX.value, [0, SWIPE_LIMIT], [0, 1]);
        return {
            opacity: opacity,
        };
    });

    // Animated overlay for NOPE (left swipe)
    const nopeOverlayStyle = useAnimatedStyle(() => {
        const opacity = interpolate(translateX.value, [-SWIPE_LIMIT, 0], [1, 0]);
        return {
            opacity: opacity,
        };
    });

    return (
        <GestureDetector gesture={panGesture}>
            <Animated.View 
                style={[styles.card, animatedStyle]}
                pointerEvents={isTop ? 'auto' : 'none'}
            >
                {/* Background Image */}
                <Image
                    source={{ uri: card.imageUrl }}
                    style={styles.image}
                    contentFit="cover"
                    transition={300}
                />

                {/* Bottom overlay for text readability */}
                <View style={styles.bottomOverlay} />
                {/* NOPE Overlay (Left Swipe) */}
                <Animated.View style={[styles.swipeOverlay, styles.nopeOverlay, nopeOverlayStyle]}>
                    <View style={[styles.overlayBadge, { borderColor: '#EF4444' }]}>
                        <Text style={styles.overlayText}>NOPE</Text>
                    </View>
                </Animated.View>

                {/* LIKE Overlay (Right Swipe) */}
                <Animated.View style={[styles.swipeOverlay, styles.likeOverlay, likeOverlayStyle]}>
                    <View style={[styles.overlayBadge, { borderColor: '#10B981' }]}>
                        <Text style={[styles.overlayText, { color: '#10B981' }]}>LIKE</Text>
                    </View>
                </Animated.View>

                {/* Card Content */}
                <View style={styles.cardHeader}>
                    <MaterialCommunityIcons name="heart-outline" size={24} color="#E11D48" />
                    <Text style={styles.badge}>Popular</Text>
                </View>
                <View style={styles.cardContent}>
                    <Text style={styles.name}>{card.name}, {card.age}</Text>
                    <Text style={styles.bio}>{card.bio}</Text>
                </View>
            </Animated.View>
        </GestureDetector>
    );
});

SwipeableCard.displayName = 'SwipeableCard';

export default SwipeableCard;

const styles = StyleSheet.create({
    card: {
        position: 'absolute',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        overflow: 'hidden',
        // Subtle shadow for elegant elevation
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
        elevation: 8,
    },
    image: {
        ...StyleSheet.absoluteFillObject,
    },
    bottomOverlay: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: '45%',
        backgroundColor: 'rgba(0,0,0,0.25)',
    },
    swipeOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        zIndex: 1,
    },
    nopeOverlay: {
        alignItems: 'flex-end',
        paddingRight: 30,
        paddingTop: 50,
    },
    likeOverlay: {
        alignItems: 'flex-start',
        paddingLeft: 30,
        paddingTop: 50,
    },
    overlayBadge: {
        borderWidth: 4,
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    overlayText: {
        fontSize: 36,
        fontWeight: '800',
        letterSpacing: 2,
        color: '#EF4444',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
    },
    badge: {
        marginLeft: 8,
        fontSize: 12,
        fontWeight: '600',
        color: '#E11D48',
        backgroundColor: '#FFE4E6',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    cardContent: {
        flex: 1,
        paddingHorizontal: 16,
        paddingBottom: 16,
        justifyContent: 'flex-end',
    },
    name: {
        fontSize: Math.min(width * 0.06, 24),
        fontWeight: '600',
        color: '#111827',
        marginBottom: 8,
    },
    bio: {
        fontSize: Math.min(width * 0.035, 15),
        color: '#6B7280',
        lineHeight: 22,
    },
});
